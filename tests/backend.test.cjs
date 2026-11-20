const assert = require('node:assert/strict');
const { createHash, createHmac, randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const origin = 'https://ppges.example';
const channel = 'canal-ppges-de-teste';
const testDomain = 'universidade.example';
const clientId = 'cliente-sintetico';
const coordinator = { id: 'coord', sub: '101', email: 'coord@' + testDomain };
const student = { id: 'discente', sub: '102', email: 'discente@' + testDomain };
const outsider = { id: 'outro', sub: '103', email: 'outro@' + testDomain };

function mockSheets() {
  let tables = new Map();
  const sheetNames = [];
  const committed = [];
  let rejectAt = null;

  function range(name, firstRow, firstColumn, rowCount, columnCount) {
    const read = () => tables.get(name).slice(firstRow, firstRow + rowCount);
    return {
      setNumberFormat() {},
      setValues(values) {
        for (let index = 0; index < values.length; index++) {
          tables.get(name)[firstRow + index] = structuredClone(values[index]);
        }
      },
      getValues() {
        return read().map(row => row.slice(firstColumn, firstColumn + columnCount));
      },
      createTextFinder(value) {
        return {
          matchCase() { return this; },
          matchEntireCell() { return this; },
          findAll() {
            return read().flatMap((row, index) => row[firstColumn] === value
              ? [{ getRow: () => firstRow + index + 1 }]
              : []);
          }
        };
      }
    };
  }

  function sheet(name) {
    if (!tables.has(name)) return null;
    return {
      getLastRow: () => tables.get(name).length,
      setFrozenRows() {},
      getRange(firstRow, firstColumn, rowCount, columnCount) {
        if (typeof firstRow === 'string') return range(name, 0, 0, 0, 0);
        return range(name, firstRow - 1, firstColumn - 1, rowCount, columnCount);
      }
    };
  }

  const spreadsheet = {
    getSheetByName: sheet,
    insertSheet(name) {
      tables.set(name, []);
      sheetNames.push(name);
      return sheet(name);
    }
  };

  function getValues(notation) {
    const [name, cells] = notation.split('!');
    const [, first, last] = cells.match(/^[A-Z]+(\d*):[A-Z]+(\d*)$/);
    const rows = tables.get(name);
    return { values: structuredClone(rows.slice(first ? Number(first) - 1 : 0, last ? Number(last) : undefined)) };
  }

  function batchUpdate({ requests }) {
    const next = structuredClone(tables);
    const destinations = [];
    const shouldRejectAt = rejectAt;
    rejectAt = null;
    for (const [index, request] of requests.entries()) {
      if (index === shouldRejectAt) throw new Error('Falha sintética de lote');
      const change = request.appendCells || request.updateCells;
      const name = sheetNames[change.sheetId ?? change.start.sheetId];
      const rows = next.get(name);
      const position = change.start?.rowIndex ?? rows.length;
      assert.equal(change.fields, 'userEnteredValue');
      for (const [offset, row] of change.rows.entries()) {
        rows[position + offset] = row.values.map(({ userEnteredValue }) =>
          userEnteredValue.numberValue ?? userEnteredValue.stringValue);
      }
      destinations.push(name);
    }
    tables = next;
    committed.push(destinations);
  }

  return {
    spreadsheetApp: { openById: () => spreadsheet, flush() {} },
    advanced: {
      Spreadsheets: {
        get: () => ({ sheets: sheetNames.map((title, sheetId) => ({ properties: { title, sheetId } })) }),
        batchUpdate,
        Values: {
          get: (_database, notation) => getValues(notation),
          batchGet: (_database, { ranges }) => ({ valueRanges: ranges.map(getValues) }),
          update({ values }, _database, notation, options) {
            assert.equal(options.valueInputOption, 'RAW');
            const [, row] = notation.match(/^Access!B(\d+)$/);
            tables.get('Access')[Number(row) - 1][1] = values[0][0];
            return { updatedCells: 1 };
          }
        }
      }
    },
    committed,
    rows: name => tables.get(name),
    rejectNextBatchAt(index) { rejectAt = index; }
  };
}

function mockDrive() {
  const files = new Map();
  const createAttempts = [];
  let hideNextFileRead = false;
  let interruptNextCreate = false;
  return {
    advanced: {
      Permissions: { list: () => ({ permissions: [{ type: 'user', role: 'owner' }] }) },
      Files: {
        generateIds: () => ({ ids: ['drive-teste-' + randomUUID()] }),
        create(meta, blob) {
          createAttempts.push(meta.id);
          if (files.has(meta.id)) throw new Error('Identificador Drive já reservado');
          const file = { ...meta, size: blob.bytes.length, bytes: blob.bytes };
          files.set(meta.id, file);
          if (interruptNextCreate) {
            interruptNextCreate = false;
            hideNextFileRead = true;
            throw new Error('Resposta de gravação perdida');
          }
          return file;
        },
        get(id) {
          if (hideNextFileRead) {
            hideNextFileRead = false;
            throw new Error('Leitura temporariamente indisponível');
          }
          if (!files.has(id)) throw new Error('Arquivo ausente');
          return files.get(id);
        }
      }
    },
    files,
    createAttempts,
    interruptNextCreate() { interruptNextCreate = true; }
  };
}

function createBackend() {
  const properties = {
    PPGES_SITE_ORIGIN: origin,
    PPGES_OAUTH_CLIENT_ID: clientId,
    PPGES_OAUTH_CLIENT_SECRET: 'segredo-ficticio',
    PPGES_ALLOWED_DOMAINS: testDomain,
    PPGES_SPREADSHEET_ID: 'planilha-teste',
    PPGES_EVIDENCE_FOLDER_ID: 'pasta-teste'
  };
  const sheets = mockSheets();
  const drive = mockDrive();
  const cache = new Map();
  let identity;
  let locked = false;
  const context = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => properties[key] }) },
    CacheService: {
      getScriptCache: () => ({
        get: key => cache.get(key),
        put: (key, value) => cache.set(key, value),
        remove: key => cache.delete(key)
      })
    },
    LockService: {
      getScriptLock: () => ({
        tryLock() {
          if (locked) return false;
          locked = true;
          return true;
        },
        releaseLock() { locked = false; }
      })
    },
    Sheets: sheets.advanced,
    SpreadsheetApp: sheets.spreadsheetApp,
    Drive: drive.advanced,
    ScriptApp: { getOAuthToken: () => 'token-google-ficticio' },
    Utilities: {
      getUuid: randomUUID,
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' },
      computeDigest: (algorithm, value) => [...createHash(algorithm).update(Buffer.from(value)).digest()],
      computeHmacSha256Signature: (value, key) => [...createHmac('sha256', key).update(value).digest()],
      base64EncodeWebSafe: value => Buffer.from(value).toString('base64url'),
      base64DecodeWebSafe: value => [...Buffer.from(value, 'base64url')],
      base64Encode: value => Buffer.from(value).toString('base64'),
      base64Decode: value => [...Buffer.from(value, 'base64')],
      newBlob: bytes => ({ bytes, getDataAsString: () => Buffer.from(bytes).toString('utf8') })
    },
    UrlFetchApp: {
      fetch(url, options) {
        if (url === 'https://oauth2.googleapis.com/token') {
          assert.equal(options.payload.redirect_uri, origin);
          assert.equal(options.payload.client_id, clientId);
          const now = Math.floor(Date.now() / 1000);
          const claims = {
            iss: 'https://accounts.google.com', aud: clientId, iat: now, exp: now + 300,
            hd: testDomain, sub: identity.sub, email: identity.email, email_verified: true
          };
          const body = Buffer.from(JSON.stringify(claims)).toString('base64url');
          return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ id_token: 'cabecalho.' + body + '.teste' }) };
        }
        const target = new URL(url);
        assert.equal(target.origin, 'https://www.googleapis.com');
        const id = target.pathname.split('/').at(-1);
        return { getResponseCode: () => 200, getContent: () => drive.files.get(id).bytes };
      }
    },
    console: { error() {} }
  });

  const sourceRoot = path.join(__dirname, '..', 'google-apps-script');
  for (const filename of fs.readdirSync(sourceRoot).filter(name => name.endsWith('.gs'))) {
    vm.runInContext(fs.readFileSync(path.join(sourceRoot, filename), 'utf8'), context, { filename });
  }
  context.initializeProject_();
  for (const collection of Object.keys(context.PPDomain.collections)) {
    assert.ok(sheets.rows(collection), 'A inicialização deve criar a coleção ' + collection);
  }

  const access = sheets.rows('Access');
  access.push(
    [coordinator.id, coordinator.sub, coordinator.email, 'Coordenação', 'coordenacao,administrador', true, '', ''],
    [student.id, '', student.email, 'Discente', 'discente', true, '', ''],
    [outsider.id, outsider.sub, outsider.email, 'Outra pessoa', 'discente', true, '', '']
  );

  function call(operation, payload = {}, session = '', browserChannel = channel) {
    return context.api({ origin, channel: browserChannel, operation, payload, session });
  }

  function login(account) {
    identity = account;
    const { challenge } = success(call('auth.begin'));
    const loginPayload = { challenge, code: 'codigo-autorizacao-sintetico' };
    const result = success(call('auth.complete', loginPayload));
    failure(call('auth.complete', loginPayload), 'UNAUTHENTICATED');
    return result.session;
  }

  return {
    call,
    login,
    sheets,
    drive,
    save(session, collection, record, expectedVersion = 0, requestId = randomUUID()) {
      return call('record.save', { collection, record, expectedVersion, requestId }, session);
    },
    setEnabled(id, enabled) {
      sheets.rows('Access').find(row => row[0] === id)[5] = enabled;
    }
  };
}

function success(result) {
  assert.equal(result.ok, true, JSON.stringify(result.error));
  return result.data;
}

function failure(result, code) {
  assert.equal(result.ok, false);
  assert.equal(result.error.code, code, JSON.stringify(result.error));
}

function createStudent(backend, session) {
  return success(backend.save(session, 'students', {
    id: 'vinculo-discente', userId: student.id, name: 'Discente fictício', email: student.email,
    registration: 'FICTICIA-1', entryDate: '2025-03-01'
  })).record;
}

function draftRequest(backend, session, studentId) {
  return success(backend.save(session, 'requests', {
    id: 'pedido-credito', studentId, title: 'Pedido fictício', type: 'Crédito por produção',
    processId: 'PROC-008', description: 'Cenário de homologação.'
  })).record;
}

test('usa desafio OAuth uma vez e revalida o papel e a autorização em cada chamada', () => {
  const backend = createBackend();
  const staffSession = backend.login(coordinator);
  const studentSession = backend.login(student);
  const otherSession = backend.login(outsider);
  const record = createStudent(backend, staffSession);

  assert.equal(backend.sheets.rows('Access').find(row => row[0] === student.id)[1], student.sub);
  assert.equal(success(backend.call('state.get', {}, studentSession)).records.students[0].id, record.id);
  assert.equal(success(backend.call('state.get', {}, otherSession)).records.students.length, 0);
  failure(backend.call('state.get', {}, studentSession, 'canal-de-outra-janela'), 'UNAUTHENTICATED');
  failure(backend.save(otherSession, 'students', { id: record.id, name: 'Alteração indevida' }, 1), 'FORBIDDEN');

  assert.equal(success(backend.call('auth.role', { role: 'administrador' }, staffSession)).user.role, 'administrador');
  assert.equal(success(backend.call('state.get', {}, staffSession)).records.students.length, 0);
  success(backend.call('auth.logout', {}, staffSession));
  failure(backend.call('state.get', {}, staffSession), 'UNAUTHENTICATED');

  backend.setEnabled(student.id, false);
  failure(backend.call('state.get', {}, studentSession), 'FORBIDDEN');
});

test('recupera reserva persistida no Drive e mantém a evidência no escopo do vínculo', () => {
  const backend = createBackend();
  const staffSession = backend.login(coordinator);
  const studentSession = backend.login(student);
  const otherSession = backend.login(outsider);
  const { id: studentId } = createStudent(backend, staffSession);
  const request = draftRequest(backend, studentSession, studentId);
  const payload = {
    collection: 'requests', recordId: request.id, name: 'prova-ficticia.pdf', mimeType: 'application/pdf',
    contentBase64: Buffer.from('%PDF-1.4\nArquivo fictício\n%%EOF').toString('base64'), requestId: randomUUID()
  };

  failure(backend.call('evidence.upload', payload, otherSession), 'FORBIDDEN');
  failure(backend.call('evidence.upload', { ...payload, mimeType: 'image/png' }, studentSession), 'BAD_REQUEST');
  backend.drive.interruptNextCreate();
  failure(backend.call('evidence.upload', payload, studentSession), 'UPLOAD_PENDING');
  assert.equal(backend.sheets.rows('Uploads')[1][5], 'pending');
  assert.equal(backend.sheets.rows('evidence').length, 1);

  const { record } = success(backend.call('evidence.upload', payload, studentSession));
  assert.equal(backend.sheets.rows('Uploads')[1][5], 'complete');
  assert.equal(backend.drive.createAttempts.length, 2);
  assert.equal(backend.drive.createAttempts[0], backend.drive.createAttempts[1]);
  assert.equal(backend.drive.files.size, 1);
  assert.equal(record.driveFileId, undefined);
  assert.equal(success(backend.call('evidence.upload', payload, studentSession)).record.id, record.id);
  assert.equal(backend.drive.createAttempts.length, 2);

  failure(backend.call('evidence.open', { evidenceId: record.id }, otherSession), 'FORBIDDEN');
  const downloaded = success(backend.call('evidence.open', { evidenceId: record.id }, studentSession));
  assert.equal(downloaded.contentBase64, payload.contentBase64);
  const events = success(backend.call('state.get', {}, staffSession)).records.audit;
  assert.ok(events.some(event => event.action === 'evidence.open' && event.recordId === record.id));
});

test('persiste decisão, crédito, histórico e recibo no mesmo lote e rejeita conflitos', () => {
  const backend = createBackend();
  const staffSession = backend.login(coordinator);
  const studentSession = backend.login(student);
  const { id: studentId } = createStudent(backend, staffSession);
  const request = draftRequest(backend, studentSession, studentId);
  const { id: productionId } = success(backend.save(studentSession, 'productions', {
    title: 'Artigo fictício', type: 'Artigo', studentId, date: '2025-04-01'
  })).record;
  success(backend.save(studentSession, 'productions', { id: productionId, status: 'Em verificação' }, 1));
  success(backend.save(staffSession, 'productions', {
    id: productionId, status: 'Confirmada', verificationRef: 'PROVA-FICTICIA'
  }, 2));
  success(backend.save(studentSession, 'requests', { id: request.id, status: 'Protocolado', productionId }, 1));
  success(backend.save(staffSession, 'requests', { id: request.id, status: 'Em instrução' }, 2));
  success(backend.save(staffSession, 'requests', { id: request.id, status: 'Apto para pauta' }, 3));

  const decision = {
    id: request.id, status: 'Decidido', decision: 'Deferido', credits: 2,
    decisionRef: 'ATA-FICTICIA', reason: 'Decisão de teste.', officialAuthority: 'Conselho'
  };
  const requestId = randomUUID();
  const writesBeforeDecision = backend.sheets.committed.length;
  backend.sheets.rejectNextBatchAt(3);
  failure(backend.save(staffSession, 'requests', decision, 4, requestId), 'SERVICE_ERROR');
  let state = success(backend.call('state.get', {}, staffSession)).records;
  assert.equal(state.requests[0].status, 'Apto para pauta');
  assert.equal(state.credits.length, 0);
  assert.equal(backend.sheets.committed.length, writesBeforeDecision);

  const applied = success(backend.save(staffSession, 'requests', decision, 4, requestId));
  assert.equal(applied.record.version, 5);
  assert.equal(backend.sheets.committed.length, writesBeforeDecision + 1);
  const updated = new Set(backend.sheets.committed.at(-1));
  for (const name of ['requests', 'credits', 'audit', 'History', 'Receipts']) assert.ok(updated.has(name));
  const replay = success(backend.save(staffSession, 'requests', decision, 4, requestId));
  assert.equal(replay.replayed, true);
  assert.equal(replay.committedVersion, 5);
  failure(backend.save(staffSession, 'requests', { ...decision, credits: 4 }, 4, requestId), 'CONFLICT');
  failure(backend.save(staffSession, 'requests', decision, 4), 'CONFLICT');
  assert.equal(backend.sheets.committed.length, writesBeforeDecision + 1);

  state = success(backend.call('state.get', {}, staffSession)).records;
  assert.equal(state.credits.length, 1);
  assert.equal(state.credits[0].amount, 2);
  const query = { collection: 'requests', recordId: request.id };
  const versions = success(backend.call('record.history', query, staffSession)).records;
  assert.deepEqual(Array.from(versions, record => record.version), [5, 4, 3, 2, 1]);
  assert.equal(versions[0].decisionRef, 'ATA-FICTICIA');
  failure(backend.call('record.history', query, studentSession), 'FORBIDDEN');
});
