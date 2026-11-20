(function () {
  'use strict';

  const people = {
    coordenacao: { id: 'demo-coord', name: 'Marina Duarte', email: 'marina@example.invalid', roles: ['coordenacao'], role: 'coordenacao' },
    secretaria: { id: 'demo-sec', name: 'Lívia Monteiro', email: 'livia@example.invalid', roles: ['secretaria'], role: 'secretaria' },
    docente: { id: 'f-3', name: 'Beatriz Oliveira', email: 'beatriz@example.invalid', roles: ['docente'], role: 'docente' },
    orientador: { id: 'f-1', name: 'Helena Martins', email: 'helena@example.invalid', roles: ['orientador'], role: 'orientador' },
    coorientador: { id: 'f-2', name: 'Miguel Costa', email: 'miguel@example.invalid', roles: ['coorientador'], role: 'coorientador' },
    discente: { id: 's-1', name: 'Isabela Ramos', email: 'isabela@example.invalid', roles: ['discente'], role: 'discente' },
    conselho: { id: 'demo-cons', name: 'Paulo Viana', email: 'paulo@example.invalid', roles: ['conselho'], role: 'conselho' },
    comissao: { id: 'demo-com', name: 'Nina Borges', email: 'nina@example.invalid', roles: ['comissao'], role: 'comissao' },
    avaliador: { id: 'demo-aval', name: 'Tiago Fonseca', email: 'tiago@example.invalid', roles: ['avaliador'], role: 'avaliador' },
    capes: { id: 'demo-capes', name: 'Carolina Campos', email: 'carolina@example.invalid', roles: ['capes'], role: 'capes' },
    administrador: { id: 'demo-admin', name: 'Renato Lima', email: 'renato@example.invalid', roles: ['administrador'], role: 'administrador' },
    egresso: { id: 's-12', name: 'Júlia Morais', email: 'julia@example.invalid', roles: ['egresso'], role: 'egresso' }
  };

  const lines = ['Engenharia de Software Aplicada', 'Metodologias e Tecnologias para Engenharia de Software'];

  function nearby(days) {
    const day = new Date();
    day.setDate(day.getDate() + days);
    return day.toISOString().slice(0, 10);
  }

  function seed() {
    const records = window.PPService.blank();
    const stamp = new Date().toISOString();
    const add = (collection, id, fields, offset = 0) => records[collection].push({
      id, version: 1, createdAt: stamp, updatedAt: new Date(Date.now() - offset * 3600000).toISOString(), ...fields
    });

    const faculty = ['Helena Martins', 'Miguel Costa', 'Beatriz Oliveira', 'André Farias', 'Sofia Lemos', 'Rafael Pires', 'Patrícia Mendes', 'Lucas Vidal'];
    faculty.forEach((name, index) => add('faculty', 'f-' + (index + 1), {
      name, email: [people.orientador.email, people.coorientador.email, people.docente.email][index] || '',
      category: index < 6 ? 'Permanente' : 'Colaborador',
      status: 'Ativo', institution: 'UNIPAMPA', line: lines[index % 2], startDate: '2025-01-01'
    }));
    add('orientations', 'co-1', { studentId: 's-1', facultyId: 'f-2', startDate: nearby(-100), endDate: nearby(50),
      status: 'Ativa', scopes: ['plans', 'tasks', 'tasks.write', 'productions'], officialRef: 'ATA DEMO-019' });

    const names = ['Isabela Ramos', 'Gabriel Azevedo', 'Camila Rocha', 'João Almeida', 'Laura Silveira', 'Pedro Bastos', 'Ana Ribeiro', 'Alice Cardoso', 'Felipe Moreira', 'Luísa Cunha', 'Daniel Vieira', 'Júlia Morais'];
    names.forEach((name, index) => add('students', 's-' + (index + 1), {
      name, registration: 'DEMO-' + String(index + 1).padStart(3, '0'), email: index === 0 ? people.discente.email : index === 11 ? people.egresso.email : '',
      cohort: index < 6 ? '2025/1' : '2026/1', entryDate: index < 6 ? '2025-03-10' : '2026-03-09',
      line: lines[index % 2], advisorId: 'f-' + (index % 6 + 1), curriculum: index < 6 ? 'v2 · demonstração' : 'v4 · demonstração',
      dueDate: nearby(index === 0 ? 18 : index === 1 ? 28 : index === 2 ? 33 : 95 + index * 11),
      creditTarget: 24, graduationDate: index === 11 ? nearby(-50) : '', status: index === 10 ? 'Trancado' : index === 11 ? 'Titulado' : 'Regular'
    }));

    add('projects', 'pj-1', { title: 'Engenharia de software para serviços públicos digitais', line: lines[0], partner: 'Organização parceira fictícia', startDate: '2025-04-01', status: 'Em andamento', description: 'Avaliação de qualidade, acessibilidade e manutenção de serviços públicos digitais.' });
    add('projects', 'pj-2', { title: 'Práticas de validação de sistemas inteligentes', line: lines[1], startDate: '2026-03-20', status: 'Em andamento' });

    [
      ['Avaliação de usabilidade em serviços digitais', 'Artigo', 's-1', ['f-1'], 'Confirmada', 'A2'],
      ['Atlas de qualidade de software em produção', 'Software', 's-2', ['f-2'], 'Confirmada', 'T2'],
      ['Processo de auditoria para interfaces acessíveis', 'Produto técnico', 's-3', ['f-3'], 'Em verificação', ''],
      ['Técnicas de verificação de modelos de linguagem', 'Artigo', 's-4', ['f-4'], 'Confirmada', 'A3'],
      ['Conjunto de dados para avaliação de testes', 'Base de dados', 's-5', ['f-5'], 'Em edição', ''],
      ['Relatório de transferência tecnológica', 'Produto técnico', 's-6', ['f-6'], 'Confirmada', 'T3']
    ].forEach(([title, type, studentId, authorIds, status, classification], index) => add('productions', 'p-' + (index + 1), {
      title, type, studentId, authorIds, status, classification, identifier: 'DEMO-PROD-' + (index + 1), date: nearby(-18 - index * 4),
      projectId: index < 3 ? 'pj-1' : 'pj-2', vehicle: index === 0 ? 'Periódico fictício de Computação Aplicada' : '', description: 'Registro fictício para demonstrar o acompanhamento da produção.'
    }, 12 + index * 21));

    add('plans', 'pl-1', { studentId: 's-1', title: 'Avaliação de usabilidade em serviços digitais', description: 'Mapear métricas, conduzir avaliação empírica e preparar a dissertação.', status: 'Aprovado', approvalRef: 'ATA DEMO-007' }, 54);
    add('plans', 'pl-2', { studentId: 's-2', title: 'Atlas de qualidade de software', description: 'Definir métricas de qualidade e avaliar adoção em ambiente piloto.', status: 'Anuído' });
    [
      ['Mapear literatura e instrumentos', 'Concluída', 'Média', -28, 100],
      ['Definir protocolo de avaliação', 'Concluída', 'Alta', -19, 100],
      ['Conduzir avaliação empírica', 'Em andamento', 'Alta', 7, 60],
      ['Preparar resultados do seminário', 'Em revisão', 'Média', 11, 85],
      ['Submeter versão revisada do artigo', 'A fazer', 'Média', 25, 0],
      ['Revisar riscos de prazo', 'A fazer', 'Alta', 31, 0]
    ].forEach(([title, status, priority, due, progress], index) => add('tasks', 'task-' + index, {
      studentId: 's-1', planId: 'pl-1', title, description: '', status, priority, dueDate: nearby(due), progress, assignee: 'Isabela Ramos'
    }));

    const workflow = [
      { studentId: 's-1', processId: 'PROC-008', type: 'Crédito por produção', title: 'Aproveitamento de produção', productionId: 'p-1', status: 'Apto para pauta', opinion: 'Parecer favorável, com documentação conferida.', assignedUserIds: ['demo-cons', 'demo-aval', 'demo-com'], scopeEnd: nearby(10) },
      { studentId: 's-2', processId: 'PROC-016', type: 'Prorrogação', title: 'Prorrogação de prazo', status: 'Em instrução' },
      { studentId: 's-3', processId: 'PROC-012', type: 'Qualificação', title: 'Designação de banca de qualificação', status: 'Em diligência' },
      { studentId: 's-4', processId: 'PROC-004', type: 'Plano de estudos', title: 'Aprovação de plano de estudos', status: 'Protocolado' },
      { studentId: 's-2', processId: 'PROC-008', type: 'Crédito por produção', title: 'Crédito por produto técnico', productionId: 'p-2', status: 'Em conciliação', decision: 'Parcial', decisionRef: 'ATA DEMO-014', credits: 2 },
      { studentId: 's-1', processId: 'PROC-011', type: 'Proficiência', title: 'Comprovação de proficiência', status: 'Encerrado', decision: 'Deferido', decisionRef: 'ATA DEMO-008', officialRef: 'GURI DEMO-008' }
    ];
    workflow.forEach((row, index) => add('requests', 'r-' + (index + 1), { description: 'Caso demonstrativo de ' + row.type.toLowerCase() + '.', ...row }, index * 14));

    add('credits', 'credit-r-5', { studentId: 's-2', requestId: 'r-5', title: 'Crédito por produto técnico', category: 'Produção', amount: 2, status: 'Pendente', date: nearby(-3) });
    const components = ['Computação em Nuvem', 'Desenvolvimento de Software', 'Engenharia de Software Experimental'];
    names.slice(0, 9).forEach((_, index) => components.slice(0, index < 4 ? 3 : 2).forEach((title, order) =>
      add('credits', 'c-' + index + '-' + order, { studentId: 's-' + (index + 1), title, category: ['Grupo I', 'Grupo II', 'Grupo III'][order], amount: 4, status: 'Conciliado', officialRef: 'GURI DEMO-' + (index + 1), date: nearby(-45) })
    ));

    [
      ['Seminário de andamento', 'Seminário', 5, 's-1'],
      ['Exame de qualificação', 'Qualificação', 11, 's-3'],
      ['Defesa de dissertação', 'Defesa', 19, 's-2'],
      ['Entrega de versão final', 'Depósito', 26, 's-4']
    ].forEach(([title, type, days, studentId], index) => add('events', 'e-' + index, {
      title, type, studentId, date: nearby(days), status: 'Planejado', description: 'Marco fictício no calendário acadêmico.'
    }));

    add('rules', 'rn-1', { title: 'Regimento interno do PPGES · v4', source: 'SRC-003', versionLabel: 'v4 · 2026', status: 'Em revisão', description: 'Conferir homologação e regime por vínculo antes da aplicação.' });
    add('rules', 'rn-2', { title: 'IN III · Aproveitamento por produção', source: 'SRC-007', versionLabel: 'Publicação de setembro de 2026', status: 'Minuta', description: 'O texto publicado está em revisão. A decisão formal rege o saldo local.' });
    add('rules', 'rn-3', { title: 'Normas de pós-graduação stricto sensu', source: 'SRC-002', versionLabel: '295/2020 e 315/2021', status: 'Histórica', description: 'Exemplo de cadastro de uma versão normativa com referência de origem.' });
    add('alumni', 'al-1', { studentId: 's-12', organization: 'Empresa fictícia de tecnologia', occupation: 'Engenheira de software', date: nearby(-34), status: 'Confirmado', visibility: 'Titular', description: 'Atuação profissional após a titulação em desenvolvimento de produtos digitais.' });
    add('impacts', 'im-1', { title: 'Adoção de avaliação de acessibilidade', productionId: 'p-1', projectId: 'pj-1', partner: 'Organização parceira fictícia', metric: 'Tempo médio de revisão', baseline: 35, result: 22, date: nearby(-14), description: 'Medição ilustrativa em minutos.', status: 'Em verificação' });

    [
      ['Solicitação encaminhada ao Conselho', 'requests', 'r-1', 'Aproveitamento de produção · Isabela Ramos', 1],
      ['Produção acadêmica confirmada', 'productions', 'p-2', 'Atlas de qualidade de software em produção', 16],
      ['Plano de estudos atualizado', 'plans', 'pl-1', 'Avaliação de usabilidade em serviços digitais', 24]
    ].forEach(([operation, collection, recordId, title, hours], index) => add('audit', 'a-' + index, {
      title, operation, collection, recordId, actor: people.coordenacao.name, actorId: people.coordenacao.id, role: 'coordenacao',
      date: new Date(Date.now() - hours * 3600000).toISOString()
    }, hours));

    return records;
  }

  window.PPGES_DEMO = { people, lines, seed };
})();
