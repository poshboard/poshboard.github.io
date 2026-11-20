const ROLES_ = new Set([
  'discente', 'docente', 'orientador', 'coorientador', 'secretaria', 'coordenacao',
  'conselho', 'comissao', 'avaliador', 'capes', 'administrador', 'egresso'
]);
const CHANNEL_RE_ = /^[A-Za-z0-9_-]{16,128}$/;
const ID_RE_ = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/;
const REQUEST_RE_ = /^[A-Za-z0-9_-]{16,120}$/;
const SESSION_SECONDS_ = 1800;
const MAX_RECORD_LENGTH_ = 40000;

function doGet(event) {
  const channel = event?.parameter?.channel;
  const origin = siteOrigin_();
  if (typeof channel !== 'string' || !CHANNEL_RE_.test(channel)) {
    return HtmlService.createHtmlOutput('<p>Abra a aplicação do PPGES para se conectar.</p>');
  }
  const template = HtmlService.createTemplateFromFile('Bridge');
  template.channel = channel;
  template.origin = origin;
  return template.evaluate().setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function api(request) {
  const correlation = Utilities.getUuid();
  try {
    const origin = siteOrigin_();
    require_(request && request.origin === origin && typeof request.channel === 'string' &&
      CHANNEL_RE_.test(request.channel), 'FORBIDDEN', 'A origem da conexão é inválida.');
    const payload = request.payload || {};
    require_(isRecord_(payload), 'BAD_REQUEST', 'Dados da operação inválidos.');
    switch (request.operation) {
      case 'auth.begin':
        return ok_(beginAuth_(request.channel));
      case 'auth.complete':
        return ok_(completeAuth_(request.channel, origin, payload));
      case 'auth.logout':
        return ok_(withMutationLock_(() => logout_(request)));
      case 'auth.role':
        return ok_(withMutationLock_(() => selectRole_(request, payload)));
      case 'state.get': {
        const user = authorize_(request);
        return ok_({ user, records: visibleState_(user, readState_().records) });
      }
      case 'record.save':
        return ok_(withMutationLock_(() => saveRecord_(authorize_(request), payload)));
      case 'record.history':
        return ok_(recordHistory_(authorize_(request), payload));
      case 'evidence.upload':
        return ok_(uploadEvidence_(request, payload));
      case 'evidence.open':
        return ok_(openEvidence_(request, payload));
      default:
        throw new PpgesError_('BAD_REQUEST', 'Operação desconhecida.');
    }
  } catch (error) {
    if (error instanceof PpgesError_) {
      return { ok: false, error: { code: error.code, message: error.message, correlation } };
    }
    if (['INVALID', 'VALIDATION', 'DUPLICATE', 'FORBIDDEN', 'CONFLICT'].includes(error?.code) &&
        typeof error.message === 'string') {
      return { ok: false, error: { code: error.code, message: error.message.slice(0, 300), correlation } };
    }
    console.error('Falha no serviço PPGES', correlation);
    return { ok: false, error: {
      code: 'SERVICE_ERROR', message: 'Não foi possível concluir a operação. Use o identificador no atendimento.',
      correlation
    } };
  }
}

class PpgesError_ extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function require_(condition, code, message) {
  if (!condition) throw new PpgesError_(code, message);
}

function ok_(data) {
  return { ok: true, data };
}

function prop_(key, fallback) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (!value && fallback === undefined) {
    throw new PpgesError_('NOT_CONFIGURED', 'A configuração institucional está incompleta.');
  }
  return value || fallback;
}

function siteOrigin_() {
  const value = prop_('PPGES_SITE_ORIGIN');
  require_(/^https:\/\/[A-Za-z0-9.-]+(?::[0-9]{1,5})?$/.test(value),
    'NOT_CONFIGURED', 'A origem institucional precisa ser HTTPS e incluir apenas o host e a porta opcional.');
  return value.toLowerCase();
}

function isRecord_(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validId_(value) {
  return typeof value === 'string' && ID_RE_.test(value);
}

function withMutationLock_(callback) {
  const lock = LockService.getScriptLock();
  require_(lock.tryLock(8000), 'BUSY', 'O serviço está ocupado. Repita com a mesma chave da operação.');
  try {
    return callback();
  } finally {
    lock.releaseLock();
  }
}

function base64Hash_(value) {
  const digest = typeof value === 'string'
    ? Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8)
    : Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value);
  return Utilities.base64EncodeWebSafe(digest).replace(/=+$/, '');
}
