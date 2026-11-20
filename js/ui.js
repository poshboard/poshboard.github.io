(function () {
  'use strict';

  const paths = {
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.3"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.3"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.3"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.3"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M15 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/>',
    cap: '<path d="m2 10 10-5 10 5-10 5-10-5Zm4 2v5c3 2 9 2 12 0v-5m4-2v6"/>',
    plan: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16M6 8h0m6 0h0m6 0h0"/>',
    file: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z"/><path d="M13 3v7h7M8 14h8m-8 3h6"/>',
    inbox: '<path d="M4 5h16l2 9v5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-5l2-9Zm-2 9h6l2 3h4l2-3h6"/>',
    chart: '<path d="M3 4v16h18M8 15v-3m5 3V8m5 7v-5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m10 3-.5 2.2-2 .9-2-.9-2 3.4 1.5 1.5v3.8l-1.5 1.5 2 3.4 2-.9 2 .9.5 2.2h4l.5-2.2 2-.9 2 .9 2-3.4-1.5-1.5v-3.8l1.5-1.5-2-3.4-2 .9-2-.9L14 3z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    bell: '<path d="M5 17h14c-2-2-2-3-2-7a5 5 0 0 0-10 0c0 4 0 5-2 7Zm5 3a2 2 0 0 0 4 0"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    external: '<path d="M13 5h6v6m0-6-9 9m7-2v6H6V7h6"/>',
    shield: '<path d="M12 22s7-3 7-9V6l-7-3-7 3v7c0 6 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/>',
    alert: '<path d="m10.3 4-8 14a1.6 1.6 0 0 0 1.4 2.4h16.6a1.6 1.6 0 0 0 1.4-2.4l-8-14a2 2 0 0 0-3.4 0ZM12 9v4m0 3h.01"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
    edit: '<path d="m14 6 4 4M4 20l4.5-1L20 7l-3-3L5 16l-1 4Z"/>',
    refresh: '<path d="M20 7v5h-5M4 17v-5h5m-4.6-1a8 8 0 0 1 14-4L20 9m-16 6 1.6 2a8 8 0 0 0 14-4"/>',
    link: '<path d="M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"/>',
    book: '<path d="M4 19a2 2 0 0 1 2-2h14V3H6a2 2 0 0 0-2 2v14Zm0 0a2 2 0 0 0 2 2h14M8 7h7m-7 4h5"/>'
  };

  function icon(name, extra = '') {
    return '<svg class="icon ' + extra + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || paths.file) + '</svg>';
  }

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const route = page => '#' + page;
  const count = value => Number(value || 0).toLocaleString('pt-BR');
  const asDate = value => new Date(String(value).length === 10 ? value + 'T12:00:00-03:00' : value);
  const date = (value, options = { day: '2-digit', month: 'short', year: 'numeric' }) =>
    !value || Number.isNaN(asDate(value).valueOf()) ? '—' : asDate(value).toLocaleDateString('pt-BR', { ...options, timeZone: 'America/Sao_Paulo' });
  const initials = name => String(name || '?').split(' ').slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase();
  const labelRole = role => ({
    coordenacao: 'Coordenação', secretaria: 'Secretaria', discente: 'Discente', docente: 'Docente', orientador: 'Orientação',
    coorientador: 'Coorientação', conselho: 'Conselho', comissao: 'Comissão', avaliador: 'Avaliador', capes: 'Operação CAPES',
    administrador: 'Administração', egresso: 'Egresso'
  })[role] || 'Visitante';
  const f = (name, label, type = 'text', required = false) => ({ name, label, type, required });

  const schema = {
    students: { one: 'Discente', many: 'Discentes', title: 'name', icon: 'cap', fields: [
      f('name', 'Nome completo', 'text', true), f('registration', 'Matrícula', 'text', true), f('email', 'E-mail institucional', 'email'), f('userId', 'ID da identidade institucional'),
      f('cohort', 'Ingresso / coorte'), f('entryDate', 'Data de ingresso', 'date'), f('status', 'Situação', 'status'), f('line', 'Linha de pesquisa'), f('advisorId', 'Orientador', 'faculty'),
      f('curriculum', 'Regime curricular'), f('dueDate', 'Prazo registrado', 'date')
    ], columns: ['name', 'registration', 'cohort', 'advisorId', 'dueDate', 'status'] },
    faculty: { one: 'Docente', many: 'Docentes', title: 'name', icon: 'users', fields: [
      f('name', 'Nome completo', 'text', true), f('email', 'E-mail institucional', 'email'), f('userId', 'ID da identidade institucional'),
      f('category', 'Categoria'), f('line', 'Linha de pesquisa'), f('institution', 'Instituição'), f('startDate', 'Início da atuação', 'date'), f('endDate', 'Fim da atuação', 'date'), f('status', 'Situação', 'status')
    ], columns: ['name', 'category', 'line', 'institution', 'status'] },
    orientations: { one: 'Coorientação', many: 'Coorientações', title: 'studentId', icon: 'users', fields: [
      f('studentId', 'Discente', 'students', true), f('facultyId', 'Coorientador', 'faculty', true), f('startDate', 'Início da coorientação', 'date', true),
      f('endDate', 'Fim da coorientação', 'date'), f('status', 'Situação', 'status'), f('scopes', 'Escopos delegados', 'scope*'), f('officialRef', 'Referência da ata ou do ato')
    ], columns: ['studentId', 'facultyId', 'startDate', 'endDate', 'status'] },
    plans: { one: 'Plano de estudos', many: 'Planos de estudos', title: 'title', icon: 'plan', fields: [
      f('title', 'Título do plano', 'text', true), f('studentId', 'Discente', 'students', true), f('description', 'Objetivos, disciplinas e marcos', 'textarea', true),
      f('status', 'Etapa do plano', 'status'), f('approvalRef', 'Referência da aprovação')
    ], columns: ['title', 'studentId', 'status', 'approvalRef', 'updatedAt'] },
    tasks: { one: 'Tarefa', many: 'Tarefas', title: 'title', icon: 'check', fields: [
      f('title', 'Nome da tarefa', 'text', true), f('studentId', 'Discente', 'students', true), f('planId', 'Plano', 'plans', true), f('parentId', 'Tarefa principal', 'tasks'),
      f('description', 'Entregável e progresso', 'textarea'), f('assignee', 'Responsável'), f('priority', 'Prioridade', 'priority'), f('dueDate', 'Prazo', 'date'), f('progress', 'Progresso (%)', 'number'), f('status', 'Etapa', 'status')
    ], columns: ['title', 'assignee', 'dueDate', 'priority', 'status'] },
    productions: { one: 'Produção', many: 'Produções', title: 'title', icon: 'file', fields: [
      f('title', 'Título da produção', 'text', true), f('type', 'Tipo', 'productionType', true), f('studentId', 'Discente', 'students'),
      f('authorIds', 'Docentes autores', 'faculty*'), f('studentIds', 'Discentes coautores', 'students*'), f('identifier', 'DOI, registro ou outro identificador'),
      f('vehicle', 'Veículo'), f('date', 'Data de publicação/registro', 'date'), f('classification', 'Classificação'), f('projectId', 'Projeto', 'projects'),
      f('description', 'Descrição, autoria e evidências', 'textarea'), f('status', 'Verificação', 'status')
    ], columns: ['title', 'type', 'studentId', 'classification', 'date', 'status'] },
    requests: { one: 'Solicitação', many: 'Solicitações', title: 'title', icon: 'inbox', fields: [
      f('title', 'Assunto da solicitação', 'text', true), f('processId', 'Processo acadêmico', 'process', true), f('type', 'Tipo / finalidade'), f('studentId', 'Discente vinculado', 'students'),
      f('productionId', 'Produção vinculada', 'productions'), f('description', 'Justificativa e dados do pedido', 'textarea', true), f('status', 'Estado do processo', 'status'),
      f('opinion', 'Parecer ou fundamentação', 'textarea'), f('assignedUserIds', 'IDs de conselheiros ou avaliadores designados', 'identities'), f('decision', 'Resultado da decisão', 'decision'),
      f('decisionRef', 'Referência da ata ou do ato'), f('credits', 'Créditos deferidos', 'number'), f('effectDueDate', 'Novo prazo autorizado', 'date'), f('officialRef', 'Comprovante do efeito oficial')
    ], columns: ['title', 'studentId', 'processId', 'status', 'updatedAt'] },
    credits: { one: 'Lançamento de crédito', many: 'Lançamentos', title: 'title', icon: 'book', fields: [
      f('title', 'Descrição do lançamento', 'text', true), f('studentId', 'Discente', 'students', true), f('requestId', 'Solicitação vinculada', 'requests'),
      f('category', 'Rubrica'), f('amount', 'Créditos', 'number', true), f('status', 'Conciliação', 'status'), f('officialRef', 'Comprovante do GURI'), f('date', 'Data de efeito', 'date')
    ], columns: ['title', 'studentId', 'category', 'amount', 'status', 'officialRef'] },
    events: { one: 'Marco acadêmico', many: 'Marcos acadêmicos', title: 'title', icon: 'calendar', fields: [
      f('title', 'Título do marco', 'text', true), f('studentId', 'Discente', 'students'), f('type', 'Tipo', 'eventType', true), f('date', 'Data', 'date', true),
      f('status', 'Situação', 'status'), f('officialRef', 'Ato ou referência oficial'), f('description', 'Descrição e composição', 'textarea')
    ], columns: ['title', 'type', 'studentId', 'date', 'status'] },
    projects: { one: 'Projeto', many: 'Projetos', title: 'title', icon: 'plan', fields: [
      f('title', 'Título do projeto', 'text', true), f('line', 'Linha de pesquisa'), f('partner', 'Organização parceira'), f('startDate', 'Data de início', 'date'),
      f('status', 'Situação', 'status'), f('description', 'Objetivos e financiamento', 'textarea')
    ], columns: ['title', 'line', 'partner', 'startDate', 'status'] },
    alumni: { one: 'Observação de egresso', many: 'Egressos', title: 'occupation', icon: 'cap', fields: [
      f('studentId', 'Egresso', 'students', true), f('organization', 'Organização'), f('occupation', 'Área de atuação ou cargo', 'text', true),
      f('date', 'Data da observação', 'date', true), f('description', 'Relação com a formação', 'textarea'), f('status', 'Verificação', 'status')
    ], columns: ['studentId', 'occupation', 'organization', 'date', 'status'] },
    impacts: { one: 'Caso de impacto', many: 'Casos de impacto', title: 'title', icon: 'chart', fields: [
      f('title', 'Título do caso', 'text', true), f('productionId', 'Produção', 'productions'), f('projectId', 'Projeto', 'projects'), f('partner', 'Organização beneficiada'),
      f('metric', 'Indicador e unidade'), f('baseline', 'Medida inicial', 'number'), f('result', 'Medida observada', 'number'), f('date', 'Data da medição', 'date'),
      f('description', 'Método, alcance e resultados', 'textarea'), f('status', 'Verificação', 'status')
    ], columns: ['title', 'partner', 'metric', 'date', 'status'] },
    rules: { one: 'Versão normativa', many: 'Normas e versões', title: 'title', icon: 'book', fields: [
      f('title', 'Título da norma', 'text', true), f('source', 'Fonte ou referência', 'text', true), f('versionLabel', 'Versão', 'text', true), f('effectiveFrom', 'Entrada em vigor', 'date'),
      f('cohort', 'Coortes abrangidas'), f('status', 'Vigência', 'status'), f('approvalRef', 'Ato de aprovação'), f('description', 'Condições e transições', 'textarea')
    ], columns: ['title', 'versionLabel', 'source', 'effectiveFrom', 'status'] },
    snapshots: { one: 'Instantâneo', many: 'Fechamentos', title: 'title', icon: 'chart', fields: [
      f('title', 'Título do fechamento', 'text', true), f('cycle', 'Ciclo de avaliação', 'text', true), f('date', 'Data de corte', 'date', true), f('description', 'Escopo e metodologia', 'textarea'),
      f('status', 'Situação', 'status'), f('officialRef', 'Protocolo ou comprovante da coleta')
    ], columns: ['title', 'cycle', 'date', 'status', 'officialRef'] },
    audit: { one: 'Registro de auditoria', many: 'Auditoria', title: 'title', icon: 'shield', fields: [], columns: ['operation', 'title', 'role', 'collection', 'date'] }
  };

  const pages = {
    overview: { title: 'Visão geral', group: 'ACOMPANHAMENTO', icon: 'grid' },
    students: { title: 'Discentes', group: 'ACOMPANHAMENTO', icon: 'cap', collection: 'students', description: 'Consulte vínculos, prazos e integralização acadêmica.' },
    plans: { title: 'Planos de trabalho', group: 'ACOMPANHAMENTO', icon: 'plan', collection: 'plans', description: 'Acompanhe metas, entregas e o andamento das pesquisas.' },
    productions: { title: 'Produções', group: 'ACOMPANHAMENTO', icon: 'file', collection: 'productions', description: 'Registre artigos, softwares e produtos técnicos em um único lugar.' },
    requests: { title: 'Solicitações', group: 'GESTÃO DO PROGRAMA', icon: 'inbox', collection: 'requests', description: 'Acompanhe protocolos, pareceres e decisões do programa.' },
    faculty: { title: 'Docentes', group: 'GESTÃO DO PROGRAMA', icon: 'users', collection: 'faculty', description: 'Veja categorias de atuação, vínculos e orientações.' },
    calendar: { title: 'Calendário acadêmico', group: 'GESTÃO DO PROGRAMA', icon: 'calendar', collection: 'events', description: 'Consulte bancas, seminários, prazos e marcos do programa.' },
    reports: { title: 'Indicadores e CAPES', group: 'GESTÃO DO PROGRAMA', icon: 'chart', description: 'Consolide os dados do percurso acadêmico e as evidências de avaliação.' },
    settings: { title: 'Configuração', group: 'SISTEMA', icon: 'settings', description: 'Gerencie o catálogo de processos, as referências normativas e os registros de auditoria.' }
  };

  const tones = {
    Regular: 'green', Confirmada: 'green', Confirmado: 'green', Aprovado: 'green', Ativo: 'green', Conciliado: 'green', Concluída: 'green', Encerrado: 'green', Vigente: 'green',
    'Em instrução': 'blue', 'Em andamento': 'blue', 'Apto para pauta': 'blue', Protocolado: 'blue', 'Em conciliação': 'blue', Planejado: 'blue', Decidido: 'blue',
    'Em diligência': 'amber', 'Em revisão': 'amber', 'Em verificação': 'amber', 'Em análise': 'amber', 'Em recurso': 'amber', Pendente: 'amber', Provisório: 'amber', Trancado: 'amber', Alta: 'amber',
    Desligado: 'red', Bloqueada: 'red', Indeferido: 'red', Estornado: 'red'
  };

  function pill(value) {
    return value ? '<span class="pill ' + (tones[value] || 'neutral') + '">' + escape(value) + '</span>' : '—';
  }

  function button(action, text, symbol, kind = 'secondary', attrs = '') {
    return '<button type="button" class="button ' + kind + '" data-action="' + action + '" ' + attrs + '>' + (symbol ? icon(symbol) : '') + escape(text) + '</button>';
  }

  function link(href, text, symbol, kind = 'ghost') {
    return '<a class="button ' + kind + '" href="' + href + '">' + (symbol ? icon(symbol) : '') + escape(text) + '</a>';
  }

  function labelOf(collection, id, state) {
    const row = state.records[collection]?.find(item => item.id === id);
    if (collection === 'orientations' && row) return labelOf('students', row.studentId, state) || 'Coorientação';
    return row?.[schema[collection]?.title] || (id ? 'Vínculo restrito ou indisponível' : '');
  }

  function fieldValue(collection, field, row, state) {
    const value = row[field];
    const descriptor = schema[collection]?.fields.find(item => item.name === field);
    if (field === 'status' || field === 'priority') return pill(value);
    if (field === 'updatedAt' || field === 'createdAt' || descriptor?.type === 'date') return escape(date(value));
    if (schema[descriptor?.type]) return escape(labelOf(descriptor.type, value, state) || '—');
    if (descriptor?.type.endsWith('*')) {
      const key = descriptor.type.slice(0, -1);
      const values = Array.isArray(value) ? value : [];
      const scopeLabels = { plans: 'Plano', tasks: 'Tarefas', 'tasks.write': 'Acompanhamento de tarefas', productions: 'Produções', requests: 'Solicitações', 'requests.opinion': 'Parecer atribuído', events: 'Marcos' };
      return escape(values.map(id => key === 'scope' ? scopeLabels[id] || id : labelOf(key, id, state)).join(', ') || '—');
    }
    if (field === 'processId') return escape(value || '—');
    if (field === 'role') return escape(labelRole(value));
    if (field === 'collection') return escape(schema[value]?.many || value || '—');
    return escape(Array.isArray(value) ? value.join(', ') : value === 0 ? 0 : value || '—');
  }

  function empty(title, description = '', symbol = 'inbox') {
    return '<div class="empty">' + icon(symbol) + '<strong>' + escape(title) + '</strong>' + (description ? '<p>' + escape(description) + '</p>' : '') + '</div>';
  }

  function metric(label, value, symbol, tone, note) {
    return '<article class="metric"><div class="metric-top"><span class="metric-icon ' + tone + '">' + icon(symbol) + '</span><span>' + escape(label) + '</span></div><strong class="metric-value">' + count(value) + '</strong><span class="metric-note">' + escape(note) + '</span></article>';
  }

  function card(title, subtitle, body, action = '') {
    return '<section class="card"><div class="card-head"><div><h2>' + escape(title) + '</h2>' + (subtitle ? '<p>' + escape(subtitle) + '</p>' : '') + '</div>' + action + '</div>' + body + '</section>';
  }

  function rowAction(collection, id) { return 'data-collection="' + collection + '" data-id="' + escape(id) + '"'; }

  function overview(state) {
    const { records, user } = state;
    const stats = state.metrics?.counts || {};
    const today = window.PPService.today();
    const open = records.requests.filter(item => !['Rascunho', 'Encerrado', 'Arquivado'].includes(item.status)).sort((a, b) => String(b.updatedAt).localeCompare(a.updatedAt));
    const upcoming = records.events.filter(item => item.date >= today && item.status !== 'Cancelado').sort((a, b) => a.date.localeCompare(b.date));
    const activity = [...records.audit].sort((a, b) => String(b.date || b.updatedAt).localeCompare(a.date || a.updatedAt)).slice(0, 3);
    const tasks = records.tasks.filter(item => !['Concluída', 'Cancelada'].includes(item.status));
    const writableRequest = state.writable('requests', { studentId: records.students[0]?.id || '' });
    const course = '<span class="hero-kicker">' + icon('cap') + ' MESTRADO PROFISSIONAL · CAMPUS ALEGRETE</span>';
    const requestBody = open.length ? '<div class="queue-list">' + open.slice(0, 4).map(item =>
      '<button type="button" class="list-row" data-action="view" ' + rowAction('requests', item.id) + '><span class="row-icon">' + icon('file') + '</span><span class="row-text"><strong>' + escape(item.title) + '</strong><small>' + escape(labelOf('students', item.studentId, state) || item.processId || item.type) + '</small></span>' + pill(item.status) + icon('chevron', 'row-chevron') + '</button>'
    ).join('') + '</div>' : empty('Nenhuma solicitação em andamento', 'Os protocolos do seu perfil aparecem aqui.');
    const calendarBody = upcoming.length ? '<div class="queue-list">' + upcoming.slice(0, 3).map(item =>
      '<button type="button" class="list-row" data-action="view" ' + rowAction('events', item.id) + '><span class="calendar-date"><strong>' + escape(date(item.date, { day: '2-digit' })) + '</strong><small>' + escape(date(item.date, { month: 'short' }).replace('.', '')) + '</small></span><span class="row-text"><strong>' + escape(item.title) + '</strong><small>' + escape(labelOf('students', item.studentId, state) || item.type) + '</small></span>' + icon('chevron', 'row-chevron') + '</button>'
    ).join('') + '</div>' : empty('Sem marcos futuros', 'Bancas, seminários e entregas previstas aparecem aqui.', 'calendar');
    const activityBody = activity.length ? '<div class="activity-list">' + activity.map(item =>
      '<div class="list-row"><span class="activity-icon">' + icon(item.collection === 'plans' ? 'plan' : item.collection === 'productions' ? 'check' : 'inbox') + '</span><span class="row-text"><strong>' + escape(item.operation) + '</strong><small>' + escape(item.title || item.collection) + '</small></span><small class="muted">' + escape(date(item.date || item.updatedAt, { day: 'numeric', month: 'short' })) + '</small></div>'
    ).join('') + '</div>' : empty('Atividade recente indisponível', 'Atos auditáveis são exibidos aos perfis autorizados.');
    const completed = records.tasks.length - tasks.length - records.tasks.filter(item => item.status === 'Cancelada').length;
    const total = records.tasks.filter(item => item.status !== 'Cancelada').length;
    const completion = total ? Math.round(completed * 100 / total) : 0;
    const planBody = total ? '<div class="plan-summary"><div class="status-row"><strong>Entregas concluídas</strong><strong>' + completion + '%</strong></div><progress class="progress" max="100" value="' + completion + '" aria-label="Percentual de entregas concluídas"></progress><p class="muted">' + completed + ' de ' + total + ' tarefas concluídas nos planos visíveis.</p></div>' : empty('Nenhuma tarefa registrada', 'As entregas dos planos ativos aparecem aqui.', 'plan');

    return '<div class="breadcrumbs">SIGA PPGES ' + icon('chevron') + ' <span>Visão geral</span></div>' +
      '<section class="hero"><div class="hero-content">' + course + '<h1>Olá, ' + escape(user.name.split(' ')[0]) + '.</h1><p>Acompanhe a vida acadêmica do PPGES, da orientação à titulação.</p><div class="hero-actions">' +
      (writableRequest ? button('new-request', 'Nova solicitação', 'plus', 'primary') : '') + link(route('requests'), 'Ver solicitações', null, 'outline') +
      '</div></div></section>' +
      '<div class="section-heading"><h2>Panorama do programa</h2><span>' + icon('calendar') + ' ' + escape(date(today, { day: 'numeric', month: 'long', year: 'numeric' })) + '</span></div>' +
      '<section class="metrics" aria-label="Indicadores do painel">' +
      metric('Discentes regulares', stats.regularStudents ?? records.students.filter(item => item.status === 'Regular').length, 'cap', 'blue', 'Vínculos acadêmicos ativos') +
      metric('Docentes ativos', stats.activeFaculty ?? records.faculty.filter(item => item.status === 'Ativo').length, 'users', 'green', 'Corpo docente do programa') +
      metric('Solicitações em andamento', open.length, 'inbox', 'amber', 'Na fila de acompanhamento') +
      metric('Produções confirmadas', stats.confirmedProductions ?? records.productions.filter(item => item.status === 'Confirmada').length, 'file', 'violet', 'Registros verificados') +
      '</section><div class="dashboard-grid">' +
      card('Solicitações em andamento', 'Protocolos que aguardam acompanhamento', requestBody, link(route('requests'), 'Ver todas')) +
      card('Próximos marcos', 'Agenda acadêmica', calendarBody, link(route('calendar'), 'Ver calendário')) +
      card('Atividade recente', '', activityBody) + card('Planos de trabalho', 'Progresso das entregas', planBody, link(route('plans'), 'Ver planos')) + '</div>';
  }

  window.PPUI = { schema, pages, icon, escape, route, count, date, initials, labelRole, pill, button, link, labelOf, fieldValue, empty, card, rowAction, overview };
})();
