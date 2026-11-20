const MAX_FILE_BYTES_ = 5 * 1024 * 1024;
const DRIVE_FIELDS_ = 'id,name,mimeType,size,parents,appProperties,trashed';
const SIGNATURES_ = {
  'application/pdf': [0x25, 0x50, 0x44, 0x46, 0x2d],
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  'image/jpeg': [0xff, 0xd8, 0xff]
};
const FILE_EXTENSIONS_ = { 'application/pdf': '.pdf', 'image/png': '.png', 'image/jpeg': '.jpg' };

function enforceStorageAcl_(fileId) {
  const approved = new Set(prop_('PPGES_STORAGE_CUSTODIANS', '')
    .toLowerCase().split(',').map(value => value.trim()).filter(Boolean));
  let nextPageToken;
  do {
    const result = Drive.Permissions.list(fileId, {
      fields: 'nextPageToken,permissions(type,role,emailAddress,deleted)',
      supportsAllDrives: true,
      pageSize: 100,
      ...(nextPageToken ? { pageToken: nextPageToken } : {})
    });
    for (const permission of result.permissions || []) {
      if (permission.deleted || permission.type === 'user' && permission.role === 'owner') continue;
      require_(['user', 'group'].includes(permission.type) &&
        approved.has(String(permission.emailAddress || '').toLowerCase()),
      'STORAGE_ACCESS', 'Revise as permissões da base ou da pasta com a custódia institucional.');
    }
    nextPageToken = result.nextPageToken;
  } while (nextPageToken);
}

function evidenceInput_(payload) {
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const description = typeof payload.description === 'string' ? payload.description.trim() : '';
  const encoded = payload.contentBase64;
  const mimeType = payload.mimeType;
  require_(name.length >= 1 && name.length <= 180 && !/[\u0000-\u001f\u007f/\\]/.test(name) &&
    description.length <= 400 && Object.hasOwn(SIGNATURES_, mimeType) &&
    typeof encoded === 'string' && encoded.length >= 12 &&
    encoded.length <= 4 * Math.ceil(MAX_FILE_BYTES_ / 3) &&
    validId_(payload.recordId) && typeof payload.collection === 'string',
  'BAD_REQUEST', 'Envie um PDF, PNG ou JPEG de até 5 MiB, associado a um registro.');
  let bytes;
  try {
    bytes = Utilities.base64Decode(encoded);
  } catch (_) {
    throw new PpgesError_('BAD_REQUEST', 'A codificação do arquivo é inválida.');
  }
  require_(bytes.length <= MAX_FILE_BYTES_ && SIGNATURES_[mimeType].every((byte, index) =>
    (bytes[index] & 255) === byte),
  'BAD_REQUEST', 'A assinatura do arquivo não corresponde ao tipo informado.');
  return { name, description, mimeType, bytes, checksum: base64Hash_(bytes), restricted: payload.restricted === true };
}

function evidenceAccess_(user, payload, state) {
  require_(!SYSTEM_COLLECTIONS_.has(payload.collection), 'BAD_REQUEST', 'O registro não aceita anexos.');
  const target = findRecord_(state.records, payload.collection, payload.recordId);
  require_(target && PPDomain.canRead(user, payload.collection, target, state.records) &&
    PPDomain.canUpload(user, payload.collection, target, state.records),
  'FORBIDDEN', 'Este papel não pode anexar evidências a este registro.');
  return target;
}

function restrictedEvidence_(payload, target) {
  const type = String(target.type || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return payload.restricted || target.restricted === true ||
    (['requests', 'events'].includes(payload.collection) &&
      (['PROC-018', 'PROC-033'].includes(target.processId) || /licenca|saude|integridade|plagio/.test(type)));
}

function evidenceVisible_(user, evidence, records) {
  if (!PPDomain.canRead(user, 'evidence', evidence, records)) return false;
  const target = findRecord_(records, evidence.collection, evidence.recordId);
  return Boolean(target && PPDomain.canRead(user, evidence.collection, target, records));
}

function uploadEvidence_(request, payload) {
  authorize_(request);
  const file = evidenceInput_(payload);
  const association = { collection: payload.collection, recordId: payload.recordId, restricted: file.restricted };
  const digest = base64Hash_(canonicalJson_({
    ...association, name: file.name, description: file.description, mimeType: file.mimeType, checksum: file.checksum
  }));

  const reservation = withMutationLock_(() => {
    const user = authorize_(request);
    const state = readState_();
    const key = mutationKey_(user, 'evidence.upload', payload.requestId);
    const replay = receiptFor_(user, state, key, digest);
    if (replay) return { replay };
    const target = evidenceAccess_(user, payload, state);
    const restricted = restrictedEvidence_(association, target);
    const folderId = prop_(restricted ? 'PPGES_RESTRICTED_FOLDER_ID' : 'PPGES_EVIDENCE_FOLDER_ID');
    const intent = lookupControl_('Uploads', key, UPLOAD_HEADER_.length);
    if (intent) {
      const [, previousDigest, driveId, id, createdAt, status] = intent.values;
      require_(previousDigest === digest, 'CONFLICT', 'Esta chave já foi usada com outro anexo.');
      require_(status === 'pending', 'CONFLICT', 'O envio já foi encerrado.');
      return { key, driveId, id, createdAt, restricted, folderId, uploaderId: user.id };
    }
    enforceStorageAcl_(folderId);
    const driveId = Drive.Files.generateIds({ count: 1, space: 'drive', type: 'files' }).ids[0];
    const id = Utilities.getUuid();
    const createdAt = new Date().toISOString();
    const command = writeCells_(sheetIds_().Uploads, [key, digest, driveId, id, createdAt, 'pending']);
    Sheets.Spreadsheets.batchUpdate({ requests: [command] }, prop_('PPGES_SPREADSHEET_ID'));
    return { key, driveId, id, createdAt, restricted, folderId, uploaderId: user.id };
  });
  if (reservation.replay) return reservation.replay;

  // Drive uses a pre-generated ID so a retry cannot create another file after an uncertain result.
  writeEvidenceFile_(reservation, file);

  return withMutationLock_(() => {
    const user = authorize_(request);
    const state = readState_();
    const replay = receiptFor_(user, state, reservation.key, digest);
    if (replay) return replay;
    const target = evidenceAccess_(user, payload, state);
    require_(restrictedEvidence_(association, target) === reservation.restricted,
      'CONFLICT', 'A classificação do registro mudou. Solicite a revisão do anexo pendente.');
    const record = stampRecord_({
      collection: association.collection,
      recordId: association.recordId,
      name: file.name,
      description: file.description,
      mimeType: file.mimeType,
      size: file.bytes.length,
      checksum: file.checksum,
      restricted: reservation.restricted,
      classification: reservation.restricted ? 'Restrita' : 'Acadêmica',
      uploadedBy: reservation.uploaderId,
      driveFileId: reservation.driveId,
      storageFolderId: reservation.folderId
    }, reservation.id, null, reservation.createdAt);
    const intent = lookupControl_('Uploads', reservation.key, UPLOAD_HEADER_.length);
    require_(intent && intent.values[2] === reservation.driveId && intent.values[5] === 'pending',
      'CONFLICT', 'A reserva do anexo foi alterada.');
    intent.values[5] = 'complete';
    persistMutation_(user, state, [{ collection: 'evidence', record, previous: null }],
      reservation.key, digest, payload.requestId, 'evidence.upload', intent);
    return { record: presentRecord_(user, 'evidence', record, state.records) };
  });
}

function writeEvidenceFile_(reservation, file) {
  enforceStorageAcl_(reservation.folderId);
  const storedName = reservation.id + FILE_EXTENSIONS_[file.mimeType];
  let document;
  try {
    document = Drive.Files.create({
      id: reservation.driveId,
      name: storedName,
      mimeType: file.mimeType,
      parents: [reservation.folderId],
      appProperties: { ppgesChecksum: file.checksum, ppgesOperation: reservation.key }
    }, Utilities.newBlob(file.bytes, file.mimeType, storedName), {
      supportsAllDrives: true, fields: DRIVE_FIELDS_
    });
  } catch (_) {
    try {
      document = Drive.Files.get(reservation.driveId, { supportsAllDrives: true, fields: DRIVE_FIELDS_ });
    } catch (_) {
      throw new PpgesError_('UPLOAD_PENDING', 'Envio pendente. Repita com a mesma chave de operação.');
    }
  }
  checkDriveFile_(document, reservation.folderId, file.mimeType, file.bytes.length, file.checksum);
  require_(document.appProperties.ppgesOperation === reservation.key, 'STORAGE_ACCESS', 'O arquivo requer revisão.');
  enforceStorageAcl_(reservation.driveId);
}

function checkDriveFile_(document, folderId, mimeType, size, checksum) {
  require_(!document.trashed && document.parents?.includes(folderId) &&
    document.mimeType === mimeType && Number(document.size) === size &&
    document.appProperties?.ppgesChecksum === checksum,
  'STORAGE_ACCESS', 'O arquivo armazenado precisa de revisão da custódia.');
}

function openEvidence_(request, payload) {
  const user = authorize_(request);
  const { records } = readState_();
  require_(validId_(payload.evidenceId), 'BAD_REQUEST', 'Identificador de anexo inválido.');
  const record = findRecord_(records, 'evidence', payload.evidenceId);
  require_(record && evidenceVisible_(user, record, records), 'FORBIDDEN',
    'O anexo não está disponível neste papel.');
  const { driveFileId, storageFolderId, mimeType, size, checksum } = record;
  require_(typeof driveFileId === 'string' && /^[A-Za-z0-9_-]{10,120}$/.test(driveFileId) &&
    Number.isInteger(size) && size > 0 && size <= MAX_FILE_BYTES_ &&
    Object.hasOwn(SIGNATURES_, mimeType), 'STORAGE_ACCESS', 'O arquivo armazenado precisa de revisão da custódia.');
  const document = Drive.Files.get(driveFileId, { supportsAllDrives: true, fields: DRIVE_FIELDS_ });
  checkDriveFile_(document, storageFolderId, mimeType, size, checksum);
  enforceStorageAcl_(driveFileId);
  const response = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + driveFileId +
    '?alt=media&supportsAllDrives=true', {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    followRedirects: false,
    muteHttpExceptions: true
  });
  require_(response.getResponseCode() === 200, 'STORAGE_ACCESS', 'O arquivo não está disponível.');
  const bytes = response.getContent();
  require_(bytes.length === size && base64Hash_(bytes) === checksum,
    'STORAGE_ACCESS', 'O arquivo não corresponde à versão registrada.');
  withMutationLock_(() => {
    const currentUser = authorize_(request);
    const currentRecords = readState_().records;
    const current = findRecord_(currentRecords, 'evidence', record.id);
    require_(current && current.version === record.version && evidenceVisible_(currentUser, current, currentRecords),
      'FORBIDDEN', 'O anexo não está disponível neste papel.');
    appendAudit_(currentUser, 'evidence.open', 'evidence', current, Utilities.getUuid());
  });
  return { id: record.id, name: record.name, mimeType, contentBase64: Utilities.base64Encode(bytes) };
}
