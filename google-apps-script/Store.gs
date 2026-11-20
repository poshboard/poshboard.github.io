const RECORD_HEADER_ = ['id', 'version', 'createdAt', 'updatedAt', 'record'];
const RECEIPT_HEADER_ = ['key', 'digest', 'collection', 'recordId', 'version', 'createdAt'];
const UPLOAD_HEADER_ = ['key', 'digest', 'driveId', 'recordId', 'createdAt', 'status'];
const HISTORY_HEADER_ = ['target', 'version', 'record', 'createdAt'];
const SYSTEM_COLLECTIONS_ = new Set(['audit', 'evidence']);
const EFFECT_COLLECTIONS_ = new Set(['credits', 'students']);

/**
 * Run from the Apps Script editor after supplying the project properties.
 * The editor's private execution prepares headings without replacing data.
 */
function initializeProject_() {
  return withMutationLock_(() => {
    const database = prop_('PPGES_SPREADSHEET_ID');
    siteOrigin_();
    prop_('PPGES_OAUTH_CLIENT_ID');
    prop_('PPGES_OAUTH_CLIENT_SECRET');
    enforceStorageAcl_(database);
    enforceStorageAcl_(prop_('PPGES_EVIDENCE_FOLDER_ID'));
    const restrictedFolder = prop_('PPGES_RESTRICTED_FOLDER_ID', '');
    if (restrictedFolder) {
      require_(restrictedFolder !== prop_('PPGES_EVIDENCE_FOLDER_ID'), 'NOT_CONFIGURED',
        'A pasta de evidências restritas deve ser exclusiva.');
      enforceStorageAcl_(restrictedFolder);
    }
    const spreadsheet = SpreadsheetApp.openById(database);
    const schemas = Object.fromEntries(collectionNames_().map(name => [name, RECORD_HEADER_]));
    Object.assign(schemas, {
      Access: ACCESS_HEADER_,
      Receipts: RECEIPT_HEADER_,
      Uploads: UPLOAD_HEADER_,
      History: HISTORY_HEADER_
    });
    for (const [name, header] of Object.entries(schemas)) {
      const sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
      if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, header.length).setValues([header]);
        sheet.setFrozenRows(1);
      } else {
        assertHeader_(sheet.getRange(1, 1, 1, header.length).getValues(), header);
      }
      if (name === 'Access') {
        // Google subjects exceed the precision of a numeric cell.
        sheet.getRange('A:E').setNumberFormat('@');
        sheet.getRange('G:H').setNumberFormat('@');
      }
    }
    SpreadsheetApp.flush();
    return { configured: true };
  });
}

function collectionNames_() {
  const names = Object.keys(PPDomain.collections);
  require_(['evidence', 'audit', 'credits'].every(name => names.includes(name)),
    'NOT_CONFIGURED', 'O catálogo de coleções está incompleto.');
  return names;
}

function readRows_(tab, columns) {
  const response = Sheets.Spreadsheets.Values.get(prop_('PPGES_SPREADSHEET_ID'),
    tab + '!' + columns, { valueRenderOption: 'UNFORMATTED_VALUE' });
  return response.values || [];
}

function assertHeader_(rows, header) {
  require_(rows.length && header.every((field, index) => rows[0][index] === field),
    'NOT_CONFIGURED', 'O esquema das planilhas precisa ser conferido.');
}

function readState_() {
  const database = prop_('PPGES_SPREADSHEET_ID');
  const names = collectionNames_();
  const response = Sheets.Spreadsheets.Values.batchGet(database, {
    ranges: names.map(name => name === 'audit' ? 'audit!A1:E1' : name + '!A:E'),
    valueRenderOption: 'UNFORMATTED_VALUE'
  });
  const records = {};
  const positions = {};
  for (let index = 0; index < names.length; index++) {
    const name = names[index];
    const rows = response.valueRanges[index].values || [];
    assertHeader_(rows, RECORD_HEADER_);
    records[name] = [];
    positions[name] = new Map();
    for (let rowIndex = 1; rowIndex < rows.length; rowIndex++) {
      const row = rows[rowIndex];
      if (row.length) parseStoredRecord_(row, rowIndex, records[name], positions[name]);
    }
  }
  return { records, positions };
}

function parseStoredRecord_(row, rowIndex, records, positions) {
  const [id, version, createdAt, updatedAt, json] = row;
  const record = typeof json === 'string' ? JSON.parse(json) : null;
  require_(validId_(id) && !positions.has(id) && Number.isInteger(version) && version >= 1 &&
    isRecord_(record) && record.id === id && record.version === version &&
    record.createdAt === createdAt && record.updatedAt === updatedAt,
  'SERVICE_ERROR', 'Um registro está inconsistente. Solicite conferência da base institucional.');
  positions.set(id, rowIndex);
  records.push(record);
}

function readAudit_(records) {
  const sheet = SpreadsheetApp.openById(prop_('PPGES_SPREADSHEET_ID')).getSheetByName('audit');
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;
  const start = Math.max(2, lastRow - 499);
  const range = readRows_('audit', 'A' + start + ':E' + lastRow);
  const positions = new Map();
  records.audit = [];
  range.forEach((row, index) => parseStoredRecord_(row, start + index - 1, records.audit, positions));
}

function visibleState_(user, records) {
  // Audit is a bounded operational projection; its full history remains in Sheets.
  if (['administrador', 'coordenacao'].includes(user.role)) readAudit_(records);
  return Object.fromEntries(collectionNames_().map(collection => [
    collection,
    records[collection]
      .filter(record => collection === 'evidence'
        ? evidenceVisible_(user, record, records)
        : PPDomain.canRead(user, collection, record, records))
      .map(record => presentRecord_(user, collection, record, records))
  ]));
}

function presentRecord_(user, collection, record, records) {
  const projected = typeof PPDomain.present === 'function'
    ? PPDomain.present(user, collection, record, records)
    : { ...record };
  if (collection !== 'evidence') return projected;
  const { driveFileId, storageFolderId, ...visible } = projected;
  return visible;
}

function findRecord_(records, collection, recordId) {
  return Object.hasOwn(records, collection) && records[collection].find(record => record.id === recordId);
}

function recordHistory_(user, payload) {
  const { collection, recordId, beforeVersion } = payload;
  require_(collectionNames_().includes(collection) && !SYSTEM_COLLECTIONS_.has(collection) &&
    validId_(recordId) && (beforeVersion == null || Number.isInteger(beforeVersion) && beforeVersion >= 1),
  'BAD_REQUEST', 'A consulta de versões é inválida.');
  // Históricos podem conter decisões ou minutas que nunca foram divulgadas à parte.
  require_(['coordenacao', 'secretaria'].includes(user.role), 'FORBIDDEN',
    'A consulta de versões exige perfil institucional responsável.');
  const { records } = readState_();
  const current = findRecord_(records, collection, recordId);
  require_(current && PPDomain.canRead(user, collection, current, records), 'FORBIDDEN',
    'O registro não está disponível neste papel.');

  const sheet = SpreadsheetApp.openById(prop_('PPGES_SPREADSHEET_ID')).getSheetByName('History');
  require_(sheet, 'NOT_CONFIGURED', 'A tabela de versões precisa ser inicializada.');
  if (sheet.getLastRow() < 2) return { records: [], nextVersion: null };
  const matches = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1)
    .createTextFinder(collection + ':' + recordId).matchCase(true).matchEntireCell(true).findAll();
  const out = [];
  let nextVersion = null;
  const rows = matches.map(match => match.getRow()).sort((left, right) => right - left);
  for (const row of rows) {
    const [[version, json]] = sheet.getRange(row, 2, 1, 2).getValues();
    if (beforeVersion != null && version >= beforeVersion) continue;
    const historic = JSON.parse(json);
    if (!PPDomain.canRead(user, collection, historic, records)) continue;
    if (out.length === 30) {
      nextVersion = out[out.length - 1].version;
      break;
    }
    out.push(presentRecord_(user, collection, historic, records));
  }
  return { records: out, nextVersion };
}

function canonicalJson_(value, depth = 0) {
  require_(depth < 12, 'BAD_REQUEST', 'Há campos com estrutura excessivamente aninhada.');
  if (value === null || typeof value === 'string' || typeof value === 'boolean' ||
      (typeof value === 'number' && Number.isFinite(value))) return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(item => canonicalJson_(item, depth + 1)).join(',') + ']';
  require_(isRecord_(value), 'BAD_REQUEST', 'Há um campo com tipo inválido.');
  return '{' + Object.keys(value).sort().map(key => {
    require_(!['__proto__', 'prototype', 'constructor'].includes(key), 'BAD_REQUEST', 'Nome de campo inválido.');
    return JSON.stringify(key) + ':' + canonicalJson_(value[key], depth + 1);
  }).join(',') + '}';
}

function mutationKey_(user, operation, requestId) {
  require_(typeof requestId === 'string' && REQUEST_RE_.test(requestId), 'BAD_REQUEST',
    'A chave de repetição da operação está ausente ou inválida.');
  return base64Hash_(user.id + ':' + operation + ':' + requestId);
}

function lookupControl_(tab, key, width) {
  const sheet = SpreadsheetApp.openById(prop_('PPGES_SPREADSHEET_ID')).getSheetByName(tab);
  require_(sheet, 'NOT_CONFIGURED', 'As tabelas operacionais precisam ser inicializadas.');
  const last = sheet.getLastRow();
  if (last < 2) return null;
  const matches = sheet.getRange(2, 1, last - 1, 1).createTextFinder(key)
    .matchCase(true).matchEntireCell(true).findAll();
  require_(matches.length <= 1, 'SERVICE_ERROR', 'Há operações duplicadas na base institucional.');
  if (!matches.length) return null;
  const rowIndex = matches[0].getRow() - 1;
  const values = sheet.getRange(rowIndex + 1, 1, 1, width).getValues()[0];
  return { values, rowIndex };
}

function receiptFor_(user, state, key, digest) {
  const receipt = lookupControl_('Receipts', key, RECEIPT_HEADER_.length);
  if (!receipt) return null;
  const [, previousDigest, collection, recordId, committedVersion] = receipt.values;
  require_(previousDigest === digest, 'CONFLICT', 'Esta chave já foi usada com outros dados.');
  const record = findRecord_(state.records, collection, recordId);
  require_(record && (collection === 'evidence'
    ? evidenceVisible_(user, record, state.records)
    : PPDomain.canRead(user, collection, record, state.records)), 'FORBIDDEN',
    'O registro não está disponível neste papel.');
  return {
    record: presentRecord_(user, collection, record, state.records),
    committedVersion,
    replayed: true
  };
}

function saveRecord_(user, payload) {
  const { collection, record: input, expectedVersion, requestId } = payload;
  require_(collectionNames_().includes(collection) && !SYSTEM_COLLECTIONS_.has(collection) &&
    isRecord_(input), 'BAD_REQUEST', 'Coleção ou registro inválido.');
  require_(input.id == null || input.id === '' || validId_(input.id), 'BAD_REQUEST', 'Identificador inválido.');
  require_(expectedVersion == null || Number.isInteger(expectedVersion) && expectedVersion >= 0,
    'BAD_REQUEST', 'Versão inválida.');
  const inputJson = canonicalJson_(input);
  require_(inputJson.length <= MAX_RECORD_LENGTH_, 'BAD_REQUEST', 'O registro excede o tamanho permitido.');
  const key = mutationKey_(user, 'record.save', requestId);
  const digest = base64Hash_(collection + '|' + (expectedVersion || 0) + '|' + inputJson);
  const state = readState_();
  const replay = receiptFor_(user, state, key, digest);
  if (replay) return replay;

  const id = input.id || Utilities.getUuid();
  const previous = findRecord_(state.records, collection, id) || null;
  require_(collection !== 'requests' || id.length <= 113, 'BAD_REQUEST',
    'O identificador da solicitação excede o limite permitido.');
  require_(collection !== 'credits' || previous || !id.startsWith('credit-'), 'BAD_REQUEST',
    'Este identificador é reservado aos créditos gerados por decisão.');
  require_(!previous || PPDomain.canRead(user, collection, previous, state.records), 'FORBIDDEN',
    'O registro não está disponível neste papel.');
  const candidate = { ...input, id };
  require_(PPDomain.canWrite(user, collection, previous || candidate, state.records), 'FORBIDDEN',
    'O papel atual não autoriza esta alteração.');
  require_((previous?.version || 0) === (expectedVersion || 0), 'CONFLICT',
    'O registro foi atualizado. Recarregue a tela para comparar as versões.');
  const clean = PPDomain.validate({ user, collection, record: candidate, previous, records: state.records });
  const now = new Date().toISOString();
  const record = stampRecord_(clean, id, previous, now);
  const effects = PPDomain.effects({ user, collection, record, previous, records: state.records }) || [];
  const extra = effects.map(effect => {
    require_(EFFECT_COLLECTIONS_.has(effect.collection) && validId_(effect.record.id), 'SERVICE_ERROR',
      'O domínio retornou um efeito inválido.');
    const existing = findRecord_(state.records, effect.collection, effect.record.id) || null;
    if (effect.collection === 'credits' && effect.record.id === 'credit-' + record.id && existing) {
      require_(existing.requestId === record.id && existing.studentId === record.studentId,
        'CONFLICT', 'Há um lançamento conflitante. Solicite conferência dos dados.');
    }
    return {
      collection: effect.collection,
      record: stampRecord_(effect.record, effect.record.id, existing, now),
      previous: existing
    };
  });
  const changes = [{ collection, record, previous }, ...extra];
  persistMutation_(user, state, changes, key, digest, requestId, 'record.save');
  // Results still pass through the projection used for reads.
  if (!PPDomain.canRead(user, collection, record, state.records)) {
    return { record: { id, version: record.version } };
  }
  return { record: presentRecord_(user, collection, record, state.records) };
}

function stampRecord_(record, id, previous, now) {
  require_(isRecord_(record), 'SERVICE_ERROR', 'O domínio retornou um registro inválido.');
  return { ...record, id, version: (previous?.version || 0) + 1, createdAt: previous?.createdAt || now, updatedAt: now };
}

function auditRecord_(user, action, collection, record, previous, requestId) {
  const now = new Date().toISOString();
  return stampRecord_({
    userId: user.id,
    actor: user.id,
    actorRole: user.role,
    action,
    collection,
    recordId: record.id,
    recordVersion: record.version,
    previousVersion: previous?.version || 0,
    requestId,
    timestamp: now
  }, Utilities.getUuid(), null, now);
}

function persistMutation_(user, state, changes, key, digest, requestId, action, uploadRow) {
  const database = prop_('PPGES_SPREADSHEET_ID');
  const tabs = sheetIds_();
  const commands = [];
  const affected = new Set();
  for (const { collection, record, previous } of changes) {
    const key = collection + ':' + record.id;
    require_(!affected.has(key), 'SERVICE_ERROR', 'O domínio retornou efeitos repetidos.');
    affected.add(key);
    const index = state.positions[collection].get(record.id);
    commands.push(writeCells_(tabs[collection], encodeRecord_(record), index));
    if (!SYSTEM_COLLECTIONS_.has(collection)) {
      commands.push(writeCells_(tabs.History, [key, record.version, JSON.stringify(record), record.updatedAt]));
    }
    const audit = auditRecord_(user, action, collection, record, previous, requestId);
    commands.push(writeCells_(tabs.audit, encodeRecord_(audit)));
  }
  const principal = changes[0];
  commands.push(writeCells_(tabs.Receipts,
    [key, digest, principal.collection, principal.record.id, principal.record.version, principal.record.updatedAt]));
  if (uploadRow) commands.push(writeCells_(tabs.Uploads, uploadRow.values, uploadRow.rowIndex));
  Sheets.Spreadsheets.batchUpdate({ requests: commands }, database);
}

function encodeRecord_(record) {
  const json = JSON.stringify(record);
  require_(json.length <= MAX_RECORD_LENGTH_, 'BAD_REQUEST', 'O registro excede o tamanho permitido.');
  return [record.id, record.version, record.createdAt, record.updatedAt, json];
}

function sheetIds_() {
  const result = Sheets.Spreadsheets.get(prop_('PPGES_SPREADSHEET_ID'), {
    fields: 'sheets(properties(sheetId,title))'
  });
  return Object.fromEntries(result.sheets.map(sheet => [sheet.properties.title, sheet.properties.sheetId]));
}

function writeCells_(sheetId, values, rowIndex) {
  require_(Number.isInteger(sheetId), 'NOT_CONFIGURED', 'As tabelas operacionais precisam ser inicializadas.');
  const rows = [{ values: values.map(value => ({
    userEnteredValue: typeof value === 'number' ? { numberValue: value } : { stringValue: String(value) }
  })) }];
  return rowIndex === undefined
    ? { appendCells: { sheetId, rows, fields: 'userEnteredValue' } }
    : { updateCells: { start: { sheetId, rowIndex, columnIndex: 0 }, rows, fields: 'userEnteredValue' } };
}

function appendAudit_(user, action, collection, record, requestId) {
  const audit = auditRecord_(user, action, collection, record, record, requestId);
  const command = writeCells_(sheetIds_().audit, encodeRecord_(audit));
  Sheets.Spreadsheets.batchUpdate({ requests: [command] }, prop_('PPGES_SPREADSHEET_ID'));
}
