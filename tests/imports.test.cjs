const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const domain = require('../js/domain.js');

const coordinator = { id: 'coord', role: 'coordenacao', roles: ['coordenacao'] };
const window = {
  PPDomain: domain,
  PPService: { createId: () => 'import-test-key-111' }
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/imports.js'), 'utf8'), { window });

function input() {
  return {
    students: [{ id: 's1', version: 2, registration: '123', name: 'Discente teste', entryDate: '2026-03-02', status: 'Regular' }],
    credits: []
  };
}

test('rejeita cabeçalhos não mapeados no extrato de conferência', () => {
  assert.throws(() => window.PPImports.stage('credits', 'matricula;senha\n123;segredo', input(), coordinator), /Cabeçalhos divergentes/);
});

test('preserva a versão do vínculo que será atualizado', () => {
  const csv = 'matricula;nome;ingresso;situacao;comprovante\r\n123;"Discente, Teste";2026-03-02;Regular;GURI-01';
  const [item] = window.PPImports.stage('students', csv, input(), coordinator);
  assert.equal(item.expectedVersion, 2);
  assert.equal(item.record.id, 's1');
  assert.equal(item.record.name, 'Discente, Teste');
});

test('estagia o crédito com decimal brasileiro e identifica duplicata do mesmo arquivo', () => {
  const source = '123;Componente;Grupo I;2,5;2026-06-03;GURI-01';
  const csv = 'matricula;descricao;rubrica;creditos;data;comprovante\n' + source + '\n' + source;
  const [first, second] = window.PPImports.stage('credits', csv, input(), coordinator);
  assert.equal(first.record.amount, 2.5);
  assert.equal(first.record.status, 'Conciliado');
  assert.equal(second.error, 'Chave repetida no arquivo.');
});

test('ignora lançamento oficial conciliado e sinaliza quando a quantidade diverge', () => {
  const records = input();
  records.credits.push({ id: 'c1', studentId: 's1', category: 'Grupo I', amount: 2, date: '2026-06-03', status: 'Conciliado', officialRef: 'GURI-01' });
  const header = 'matricula;descricao;rubrica;creditos;data;comprovante\n';
  assert.equal(window.PPImports.stage('credits', header + '123;Componente;Grupo I;2;2026-06-03;GURI-01', records, coordinator)[0].skipped, true);
  assert.match(window.PPImports.stage('credits', header + '123;Componente;Grupo I;4;2026-06-03;GURI-01', records, coordinator)[0].error, /outro valor/);
});
