const ACCESS_HEADER_ = ['id', 'sub', 'email', 'name', 'roles', 'enabled', 'startsAt', 'endsAt'];
const EXTERNAL_ROLES_ = new Set(['avaliador', 'coorientador', 'egresso']);

function nonce_(purpose) {
  const random = [purpose, Utilities.getUuid(), Utilities.getUuid(), Date.now()].join(':');
  const signature = Utilities.computeHmacSha256Signature(random, prop_('PPGES_OAUTH_CLIENT_SECRET'));
  return Utilities.base64EncodeWebSafe(signature).replace(/=+$/, '');
}

function beginAuth_(channel) {
  const challenge = nonce_('challenge');
  CacheService.getScriptCache().put('auth:' + base64Hash_(channel), base64Hash_(challenge), 300);
  return { challenge };
}

function completeAuth_(channel, origin, payload) {
  require_(typeof payload.code === 'string' && payload.code.length >= 8 && payload.code.length <= 4000 &&
    typeof payload.challenge === 'string' && CHANNEL_RE_.test(payload.challenge),
  'BAD_REQUEST', 'O código ou desafio de login não foi recebido.');
  withMutationLock_(() => {
    const cache = CacheService.getScriptCache();
    const key = 'auth:' + base64Hash_(channel);
    require_(cache.get(key) === base64Hash_(payload.challenge), 'UNAUTHENTICATED',
      'O desafio expirou. Inicie o login novamente.');
    cache.remove(key);
  });

  const clientId = prop_('PPGES_OAUTH_CLIENT_ID');
  const response = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method: 'post',
    payload: {
      code: payload.code,
      client_id: clientId,
      client_secret: prop_('PPGES_OAUTH_CLIENT_SECRET'),
      redirect_uri: origin,
      grant_type: 'authorization_code'
    },
    followRedirects: false,
    muteHttpExceptions: true
  });
  require_(response.getResponseCode() === 200, 'UNAUTHENTICATED',
    'O Google não confirmou este código. Inicie o login novamente.');
  const tokens = JSON.parse(response.getContentText());
  // The ID token is returned directly by Google's token endpoint over validated TLS.
  // The backend never accepts browser-supplied ID tokens.
  const identity = trustedIdentity_(tokens.id_token, clientId);
  const user = withMutationLock_(() => userForIdentity_(identity, '', true));
  const session = nonce_('session');
  CacheService.getScriptCache().put(sessionKey_(session), JSON.stringify({
    identity,
    role: user.role,
    channel,
    expiresAt: Date.now() + SESSION_SECONDS_ * 1000
  }), SESSION_SECONDS_);
  return { session, user };
}

function trustedIdentity_(token, clientId) {
  require_(typeof token === 'string' && token.length <= 14000, 'UNAUTHENTICATED',
    'O Google não retornou a identificação da conta.');
  let claims;
  try {
    const parts = token.split('.');
    if (parts.length === 3 && parts.every(part => /^[A-Za-z0-9_-]+$/.test(part))) {
      const encoded = parts[1].padEnd(Math.ceil(parts[1].length / 4) * 4, '=');
      const decoded = Utilities.newBlob(Utilities.base64DecodeWebSafe(encoded)).getDataAsString('UTF-8');
      claims = JSON.parse(decoded);
    }
  } catch (_) {
    // Report invalid issuer data through the regular authentication error.
  }
  const now = Math.floor(Date.now() / 1000);
  require_(claims && ['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss) &&
    claims.aud === clientId && (!claims.azp || claims.azp === clientId) &&
    Number.isFinite(claims.exp) && claims.exp > now &&
    Number.isFinite(claims.iat) && claims.iat <= now + 60 &&
    typeof claims.sub === 'string' && /^[0-9]{1,100}$/.test(claims.sub) &&
    claims.email_verified === true && typeof claims.email === 'string' &&
    /^[^@\s]+@[^@\s]+$/.test(claims.email) && claims.email.length <= 254,
  'UNAUTHENTICATED', 'O Google não confirmou uma identidade válida e verificada.');

  return {
    sub: claims.sub,
    email: claims.email.toLowerCase(),
    name: typeof claims.name === 'string' ? claims.name.slice(0, 120) : '',
    domain: typeof claims.hd === 'string' ? claims.hd.toLowerCase() : ''
  };
}

function sessionKey_(session) {
  return 'session:' + base64Hash_(session);
}

function sessionData_(request) {
  require_(typeof request.session === 'string' && CHANNEL_RE_.test(request.session),
    'UNAUTHENTICATED', 'Entre com uma conta autorizada.');
  const raw = CacheService.getScriptCache().get(sessionKey_(request.session));
  const data = raw ? JSON.parse(raw) : null;
  require_(data && data.channel === request.channel && data.expiresAt > Date.now(),
    'UNAUTHENTICATED', 'Sua sessão expirou. Entre novamente.');
  return data;
}

function authorize_(request) {
  const session = sessionData_(request);
  const requestedRole = request.role || request.payload?.role;
  const user = userForIdentity_(session.identity, requestedRole || session.role, false);
  if (requestedRole) require_(user.role === requestedRole, 'FORBIDDEN', 'O papel solicitado está inativo.');
  return user;
}

function selectRole_(request, payload) {
  require_(ROLES_.has(payload.role), 'BAD_REQUEST', 'Papel desconhecido.');
  const session = sessionData_(request);
  const user = userForIdentity_(session.identity, payload.role, false);
  require_(user.role === payload.role, 'FORBIDDEN', 'O papel solicitado está inativo.');
  session.role = user.role;
  const remaining = Math.max(1, Math.ceil((session.expiresAt - Date.now()) / 1000));
  CacheService.getScriptCache().put(sessionKey_(request.session), JSON.stringify(session), remaining);
  return { user };
}

function logout_(request) {
  if (typeof request.session === 'string' && CHANNEL_RE_.test(request.session)) {
    const cache = CacheService.getScriptCache();
    const key = sessionKey_(request.session);
    const raw = cache.get(key);
    if (raw && JSON.parse(raw).channel === request.channel) cache.remove(key);
  }
  return { signedOut: true };
}

function userForIdentity_(identity, requestedRole, bind) {
  const database = prop_('PPGES_SPREADSHEET_ID');
  const rows = readRows_('Access', 'A:H');
  assertHeader_(rows, ACCESS_HEADER_);
  const matches = [];
  const foundIds = new Set();
  const allowedDomains = prop_('PPGES_ALLOWED_DOMAINS', 'unipampa.edu.br')
    .toLowerCase().split(',').map(value => value.trim());
  const emailDomain = identity.email.split('@')[1];
  const institutional = allowedDomains.includes(emailDomain) &&
    allowedDomains.includes(identity.domain);
  const externalAllowed = prop_('PPGES_ALLOW_EXTERNAL_GOOGLE', 'false') === 'true';
  require_(institutional || externalAllowed, 'FORBIDDEN', 'A conta está fora dos domínios autorizados.');

  rows.slice(1).forEach((row, index) => {
    const [id, sub, email, name, roles, enabled, startsAt, endsAt] = row;
    if (!id) return;
    require_(validId_(id) && !foundIds.has(id), 'NOT_CONFIGURED',
      'Há identificadores inválidos ou duplicados na relação de acesso.');
    foundIds.add(id);
    const mayBindEmail = institutional || emailDomain === 'gmail.com' ||
      (identity.domain && identity.domain === emailDomain);
    const matchesSubject = sub && String(sub) === identity.sub;
    const matchesInvitation = bind && !sub && mayBindEmail &&
      String(email || '').trim().toLowerCase() === identity.email;
    if (!matchesSubject && !matchesInvitation) return;
    matches.push({ id, sub, email, name, roles, enabled, startsAt, endsAt, rowNumber: index + 2 });
  });

  require_(matches.length === 1, 'FORBIDDEN', 'A conta precisa de uma autorização individual vigente.');
  const account = matches[0];
  require_(String(account.email || '').trim().toLowerCase() === identity.email, 'FORBIDDEN',
    'A conta precisa ser conciliada com o cadastro institucional.');
  const start = account.startsAt ? storedInstant_(account.startsAt) : -Infinity;
  const end = account.endsAt ? storedInstant_(account.endsAt) : Infinity;
  const now = Date.now();
  require_((account.enabled === true || account.enabled === 'TRUE') && start <= now && now < end,
    'FORBIDDEN', 'A autorização da conta está inativa ou fora da vigência.');

  const roles = [...new Set(String(account.roles || '').split(',').map(role => role.trim()))]
    .filter(role => ROLES_.has(role) && (institutional || EXTERNAL_ROLES_.has(role)));
  require_(roles.length > 0, 'FORBIDDEN', 'A conta não possui um papel ativo.');

  if (!account.sub) {
    const command = Sheets.Spreadsheets.Values.update({ values: [[identity.sub]] }, database,
      'Access!B' + account.rowNumber, { valueInputOption: 'RAW' });
    require_(command.updatedCells === 1, 'SERVICE_ERROR', 'Não foi possível vincular a conta.');
  }

  return {
    id: account.id,
    name: typeof account.name === 'string' && account.name.trim() ? account.name.trim() : identity.name,
    email: identity.email,
    roles,
    role: roles.includes(requestedRole) ? requestedRole : roles[0],
    accessSensitive: institutional && prop_('PPGES_SENSITIVE_ACCESS_IDS', '')
      .split(',').map(value => value.trim()).includes(account.id)
  };
}

function storedInstant_(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T.+(?:Z|[+-]\d{2}:\d{2})$/.test(value)
    ? Date.parse(value)
    : NaN;
}
