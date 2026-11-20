const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const domain = require('../js/domain.js');

const actor = (role, id = role, extra = {}) => ({ role, id, roles: [role], ...extra });
const coordinator = actor('coordenacao');
const student = actor('discente', 'student-sub', { email: 'discente@exemplo.invalid' });
const advisor = actor('orientador', 'advisor-sub');

function fixture() {
  return {
    students: [{ id: 's1', name: 'Discente', email: student.email, userId: student.id, advisorId: 'd1', dueDate: '2026-11-28', status: 'Regular' }],
    faculty: [{ id: 'd1', userId: advisor.id, name: 'Docente', email: 'docente@exemplo.invalid', category: 'Permanente', status: 'Ativo', startDate: '2025-01-01' }],
    productions: [{ id: 'p1', studentId: 's1', status: 'Confirmada', date: '2025-09-10', type: 'Artigo', identifier: '10.1234/teste' }],
    requests: [], credits: [], plans: [], evidence: []
  };
}

function step(records, user, collection, record, previous) {
  return domain.validate({ records, user, collection, record, previous });
}

function finalCreditRequest(records) {
  const previous = {
    id: 'r1', version: 4, title: 'Pedido de crédito', studentId: 's1', status: 'Apto para pauta',
    type: 'Crédito por produção', processId: 'PROC-008', description: 'Justificativa.', productionId: 'p1'
  };
  return step(records, coordinator, 'requests', {
    ...previous, status: 'Decidido', decision: 'Parcial', decisionRef: 'ATA-12', reason: 'Ato atribuiu dois créditos.', credits: 2
  }, previous);
}

test('o backend e o frontend executam a mesma fonte de domínio', () => {
  const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  assert.equal(read('js/domain.js'), read('google-apps-script/Domain.gs'));
});

test('vínculo de identidade prevalece sobre coincidência de e-mail', () => {
  const records = fixture();
  const target = records.students[0];
  assert.equal(domain.canRead(student, 'students', target, records), true);
  assert.equal(domain.canRead({ ...student, id: 'different-sub' }, 'students', target, records), false);
  assert.equal(domain.canRead(advisor, 'students', target, records), true);
  records.faculty[0].endDate = '2025-01-02';
  assert.equal(domain.canRead(advisor, 'students', target, records), false);
});

test('conselheiro só vê casos atribuídos dentro da janela e sem impedimento', () => {
  const records = fixture();
  const member = actor('conselho');
  const target = { id: 'r1', studentId: 's1', status: 'Apto para pauta', assignedUserIds: [member.id], scopeEnd: '2099-12-31' };
  assert.equal(domain.canRead(member, 'requests', target, records), true);
  assert.equal(domain.canRead(member, 'requests', { ...target, impededUserIds: [member.id] }, records), false);
  assert.equal(domain.canRead(member, 'requests', { ...target, scopeEnd: '2020-01-01' }, records), false);
  assert.equal(domain.canRead(member, 'requests', { ...target, processId: 'PROC-018' }, records), false);
});

test('comissão instrui casos atribuídos sem editar a decisão ou expor outras atribuições', () => {
  const records = fixture();
  const member = actor('comissao', 'comissao-sub');
  const request = {
    id: 'r-vagas', title: 'Seleção', type: 'Seleção', processId: 'PROC-001', status: 'Em instrução',
    assignedUserIds: [member.id, 'outro-sub'], scopeEnd: '2099-12-31', description: 'Conferir o processo.'
  };
  assert.equal(domain.canRead(member, 'requests', request, records), true);
  assert.equal(domain.canRead(actor('comissao', 'outsider'), 'requests', request, records), false);
  assert.deepEqual(domain.present(member, 'requests', request, records).assignedUserIds, [member.id]);
  assert.equal(step(records, member, 'requests', { opinion: 'Conferido.' }, request).opinion, 'Conferido.');
  assert.throws(() => step(records, member, 'requests', { reason: 'Decisão adulterada' }, request), /parecer/);
  assert.equal(domain.canWrite(member, 'requests', { ...request, status: 'Decidido' }, records), false);
});

test('coorientação formal limita escopo e período e preserva a atribuição do orientador titular', () => {
  const records = fixture();
  const coadvisor = actor('coorientador', 'coadvisor-sub');
  records.faculty.push({ id: 'co1', userId: coadvisor.id, name: 'Coorientador' });
  const proposed = { facultyId: 'co1', studentId: 's1', startDate: '2020-01-01', status: 'Ativa', scopes: ['plans', 'tasks', 'tasks.write'] };
  assert.throws(() => step(records, coordinator, 'orientations', proposed), /referência formal/);
  assert.throws(() => step(records, coordinator, 'orientations', { ...proposed, scopes: ['tasks.write'], officialRef: 'ATO' }), /leitura/);
  const link = step(records, coordinator, 'orientations', { ...proposed, officialRef: 'ATA-16' });
  records.orientations = [{ ...link, id: 'co-link' }];
  const plan = { id: 'pl1', studentId: 's1', status: 'Aprovado' };
  const task = { id: 't1', studentId: 's1', planId: 'pl1', title: 'Entrega', status: 'Em revisão' };
  assert.equal(domain.canRead(coadvisor, 'plans', plan, records), true);
  assert.equal(domain.canWrite(coadvisor, 'tasks', task, records), true);
  assert.equal(domain.canRead(coadvisor, 'students', records.students[0], records), false);
  assert.equal(domain.canRead(coadvisor, 'requests', { studentId: 's1', status: 'Em instrução' }, records), false);
  records.plans.push(plan);
  assert.throws(() => step(records, coadvisor, 'tasks', { status: 'Concluída', validationRef: 'Parecer' }, task), /orientador/);
  assert.equal(domain.canRead(advisor, 'plans', plan, records), true);
  records.orientations[0].endDate = '2024-12-31';
  assert.equal(domain.canRead(coadvisor, 'plans', plan, records), false);
});

test('docente vê sua atuação e sua produção sem acesso ao dossiê discente', () => {
  const records = fixture();
  const faculty = actor('docente', advisor.id);
  const production = { ...records.productions[0], authorIds: ['d1'] };
  assert.equal(domain.canRead(faculty, 'faculty', records.faculty[0], records), true);
  assert.equal(domain.canRead(faculty, 'productions', production, records), true);
  assert.equal(Boolean(domain.canRead(faculty, 'productions', { ...production, authorIds: [] }, records)), false);
  assert.equal(domain.canRead(faculty, 'students', records.students[0], records), false);
});

test('egresso registra trajetória em nome próprio e só abre observações compartilhadas com o titular', () => {
  const records = fixture();
  records.students[0].status = 'Titulado';
  const alumnus = actor('egresso', student.id);
  const created = step(records, alumnus, 'alumni', { occupation: 'Engenheiro', date: '2026-11-20' });
  assert.equal(created.studentId, 's1');
  assert.equal(created.visibility, 'Titular');
  assert.equal(domain.canRead(alumnus, 'alumni', created, records), true);
  assert.equal(domain.canRead(alumnus, 'alumni', { ...created, visibility: 'Interna' }, records), false);
  assert.equal(domain.canRead(alumnus, 'students', records.students[0], records), false);
  assert.equal(domain.canWrite(alumnus, 'alumni', { ...created, status: 'Confirmado' }, records), false);
});

test('decisão formal gera um lançamento pendente e conciliação conserva seu identificador', () => {
  const records = fixture();
  const grant = finalCreditRequest(records);
  const first = domain.effects({ collection: 'requests', record: grant, records });
  assert.equal(first.length, 1);
  assert.equal(first[0].record.amount, 2);
  assert.equal(first[0].record.status, 'Pendente');
  records.credits.push(first[0].record);
  records.requests.push(grant);
  assert.deepEqual(domain.effects({ collection: 'requests', record: grant, records }), []);
  const previous = { ...grant, status: 'Em conciliação' };
  const next = step(records, coordinator, 'requests', { status: 'Encerrado', officialRef: 'GURI-12' }, previous);
  const reconciled = domain.effects({ collection: 'requests', record: next, previous, records });
  assert.equal(reconciled[0].record.id, first[0].record.id);
  assert.equal(reconciled[0].record.status, 'Conciliado');
  records.credits[0] = reconciled[0].record;
  const summary = domain.derive(records, coordinator, '2026-11-20');
  assert.equal(summary.dossiers[0].officialCredits, 2);
  assert.equal(summary.dossiers[0].pendingCredits, 0);
});

test('conciliação vincula crédito importado com o mesmo comprovante e conta o saldo uma vez', () => {
  const records = fixture();
  const grant = finalCreditRequest(records);
  const previous = { ...grant, status: 'Em conciliação' };
  records.credits.push(
    domain.effects({ collection: 'requests', record: grant, records })[0].record,
    { id: 'imported', studentId: 's1', category: 'Produção', amount: 2, status: 'Conciliado', officialRef: 'GURI-12' }
  );
  const next = step(records, coordinator, 'requests', { status: 'Encerrado', officialRef: 'GURI-12' }, previous);
  const changes = domain.effects({ collection: 'requests', record: next, previous, records });
  assert.equal(changes.length, 2);
  records.credits = changes.map((effect) => effect.record);
  assert.equal(records.credits.find((item) => item.id === 'imported').status, 'Vinculado');
  assert.equal(domain.derive(records, coordinator, '2026-11-20').dossiers[0].officialCredits, 2);
});

test('estudante não pode acrescentar decisão ou alterar solicitação pautada', () => {
  const records = fixture();
  const grant = finalCreditRequest(records);
  assert.throws(() => step(records, student, 'requests', { credits: 20 }, grant), /institucional/);
  assert.throws(() => step(records, student, 'requests', { description: 'Alteração' }, grant), /preservados/);
});

test('discente protocola pedido próprio mesmo com campos de atribuição omitidos', () => {
  const records = fixture();
  const request = step(records, student, 'requests', {
    title: 'Pedido de crédito', studentId: 's1', status: 'Protocolado', type: 'Crédito por produção',
    processId: 'PROC-008', description: 'Justificativa.', productionId: 'p1'
  });
  assert.deepEqual(request.assignedUserIds, []);
  assert.equal(request.status, 'Protocolado');
});

test('cada processo tem um esquema próprio e os dados são normalizados a partir dele', () => {
  const records = fixture();
  assert.deepEqual(Object.keys(domain.processFields), domain.processes.map((process) => process.id));
  for (const fields of Object.values(domain.processFields)) {
    assert.ok(fields.length > 0);
    assert.equal(new Set(fields.map((field) => field.key)).size, fields.length);
  }
  const input = {
    title: 'Crédito por publicação', studentId: 's1', type: 'Crédito por produção',
    processId: 'PROC-008', description: 'Resultados verificáveis.', productionId: 'p1'
  };
  const request = step(records, student, 'requests', {
    ...input, processData: { creditPurpose: '   Créditos complementares  ', participationShare: '0' }
  });
  assert.deepEqual(request.processData, { creditPurpose: 'Créditos complementares', participationShare: 0 });
  assert.throws(() => step(records, student, 'requests', {
    ...input, processData: { activity: 'Campo de outro processo' }
  }), /não pertence/);
  assert.throws(() => step(records, student, 'requests', {
    ...input, processId: 'PROC-010', processData: { presentationDate: '2026-02-30' }
  }), /data válida/);
  assert.throws(() => step(records, student, 'requests', {
    ...input, processId: 'PROC-010', processData: { participation: 'Desconhecido' }
  }), /opção válida/);
});

test('campos do processo podem mudar no rascunho e na diligência', () => {
  const records = fixture();
  const request = {
    id: 'r-task', title: 'Seminário', studentId: 's1', processId: 'PROC-010',
    type: 'Seminário', status: 'Rascunho', description: 'Apresentação.',
    processData: { edition: 'Edição anterior', participation: 'Apresentador' }
  };
  const edited = step(records, student, 'requests', { processData: { edition: '', hours: '10' } }, request);
  assert.deepEqual(edited.processData, { participation: 'Apresentador', hours: 10 });
  const switched = step(records, student, 'requests', { processId: 'PROC-011', processData: { language: 'Inglês' } }, request);
  assert.deepEqual(switched.processData, { language: 'Inglês' });
  const filed = { ...request, status: 'Protocolado' };
  assert.throws(() => step(records, coordinator, 'requests', {
    status: 'Em instrução', processData: { hours: 20 }
  }, filed), /preservados/);
  const instructed = step(records, student, 'requests', {
    status: 'Em instrução', processData: { hours: 20 }
  }, { ...filed, status: 'Em diligência' });
  assert.equal(instructed.processData.hours, 20);
});

test('fechamento CAPES deriva o resumo no domínio e preserva seu conteúdo no envio', () => {
  const records = fixture();
  const fields = { title: 'Coleta 2025', date: '2025-12-31', cycle: '2025', summary: '{"falsificado":true}' };
  const draft = step(records, coordinator, 'snapshots', fields);
  assert.equal(draft.summary, '');
  const closed = step(records, coordinator, 'snapshots', { status: 'Fechado', summary: fields.summary }, { ...draft, id: 'close-1' });
  const verified = JSON.parse(closed.summary);
  assert.equal(verified.production.bibliographic, 1);
  assert.equal(verified.falsificado, undefined);
  records.productions.length = 0;
  const sent = step(records, coordinator, 'snapshots', {
    status: 'Enviado', summary: fields.summary, officialRef: 'RECIBO-1'
  }, closed);
  assert.equal(sent.summary, closed.summary);
});

test('prorrogação só afeta prazo após decisão, com referência ao ato', () => {
  const records = fixture();
  const previous = { id: 'r2', title: 'Prorrogação', type: 'Prorrogação', processId: 'PROC-016', studentId: 's1', description: 'Justificativa', status: 'Apto para pauta' };
  const intent = { status: 'Decidido', decision: 'Deferido', decisionRef: 'ATA-15', reason: 'Deliberação.' };
  assert.throws(() => step(records, coordinator, 'requests', intent, previous), /data efetiva/);
  const record = step(records, coordinator, 'requests', { ...intent, effectDueDate: '2027-02-14' }, previous);
  const changes = domain.effects({ collection: 'requests', record, previous, records });
  assert.equal(changes[0].collection, 'students');
  assert.equal(changes[0].record.dueDateRef, 'ATA-15');
});

test('validação de tarefa exige orientador ativo', () => {
  const records = fixture();
  records.plans.push({ id: 'pl1', studentId: 's1', status: 'Aprovado' });
  const previous = { id: 't1', studentId: 's1', planId: 'pl1', title: 'Etapa', status: 'Em revisão' };
  const reviewed = { status: 'Concluída', validationRef: 'Parecer' };
  assert.throws(() => step(records, student, 'tasks', reviewed, previous), /orientador/);
  assert.equal(step(records, advisor, 'tasks', reviewed, previous).progress, 100);
});

test('DOI canônico impede duplicidade e minuta não pode emitir efeitos', () => {
  const records = fixture();
  assert.throws(() => step(records, coordinator, 'productions', {
    title: 'Artigo', type: 'Artigo', studentId: 's1', identifier: 'https://doi.org/10.1234/TESTE', date: '2025-09-10'
  }), { code: 'DUPLICATE' });
  assert.throws(() => step(records, coordinator, 'rules', {
    title: 'Norma', source: 'SRC-007', versionLabel: '1', description: 'Minuta', status: 'Vigente'
  }), /aprovação/);
});
