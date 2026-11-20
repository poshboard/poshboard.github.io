(function () {
  'use strict';

  const UI = window.PPUI;
  const Domain = window.PPDomain;
  const Config = window.PPGES_CONFIG;
  const { schema, pages, icon, escape, route, count, date, labelRole, initials, pill, button, empty, card, rowAction, fieldValue, labelOf } = UI;
  const { DemoService, GoogleService, encodeFile, createId, blank, today } = window.PPService;
  const imports = window.PPImports;
  const get = id => document.getElementById(id);
  const main = get('main-content');
  const dialog = get('dialog');
  const state = { user: null, records: blank(), page: 'overview', tab: '', query: '', filter: '', tablePage: 0, planId: '', cycle: '2025–2028', ready: false };
  const usingDemo = Config.demo === true;
  let service;
  let toastTimer;
  let stagedImport;

  const headings = {
    operation: 'Operação', title: 'Registro', role: 'Perfil', collection: 'Módulo', date: 'Data', updatedAt: 'Atualização', processId: 'Processo'
  };
  const createLabels = {
    students: 'Novo discente', faculty: 'Novo docente', plans: 'Novo plano', tasks: 'Nova tarefa', productions: 'Nova produção',
    requests: 'Nova solicitação', credits: 'Novo lançamento', events: 'Novo marco', projects: 'Novo projeto',
    alumni: 'Nova observação', impacts: 'Novo caso', rules: 'Nova versão', snapshots: 'Novo fechamento', orientations: 'Nova coorientação'
  };
  const staff = ['coordenacao', 'secretaria'];
  const role = () => state.user?.role;
  const row = (collection, id) => state.records[collection]?.find(item => item.id === id);
  const normalized = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const processLabel = id => Domain.processes.find(item => item.id === id)?.title || '';
  const acted = collection => !['audit', 'evidence'].includes(collection);
  state.writable = (collection, record) => acted(collection) && Domain.canWrite(state.user, collection, record, state.records);

  const additionalFields = {
    students: { officialRef: ['Ato ou registro acadêmico'], dueDateRef: ['Ato que fundamenta o prazo'], creditTarget: ['Meta de créditos confirmada', 'number'], graduationDate: ['Data da titulação', 'date'] },
    faculty: { officialRef: ['Ato do vínculo docente'], lattes: ['Currículo Lattes'], careerStage: ['Categoria avaliativa PPJ/PPS'], experienceYears: ['Experiência em orientação (anos)', 'number'] },
    orientations: { terminationRef: ['Ato que encerra a coorientação'] },
    plans: { supersedesId: ['Versão anterior', 'plans'], officialRef: ['Referência institucional'] },
    projects: { endDate: ['Fim do projeto', 'date'], officialRef: ['Instrumento ou ato'], funding: ['Financiamento'], ownerId: ['Docente responsável', 'faculty'] },
    tasks: { validationRef: ['Referência de validação da entrega'] },
    productions: { coauthorStudentIds: ['Discentes coautores', 'students*'], classificationSource: ['Fonte da classificação'], officialRef: ['Referência oficial'], verificationRef: ['Comprovação de verificação'], license: ['Licença de uso'], bibliographicKind: ['Espécie bibliográfica'] },
    requests: {
      reason: ['Motivo, recurso ou fundamentação', 'textarea'], provisionalRef: ['Referência do ato ad referendum'], officialAuthority: ['Instância decisória'],
      ruleId: ['Versão normativa aplicável', 'rules'], relatedRequestId: ['Processo anterior relacionado', 'requests'], evidenceRef: ['Referência de evidência'],
      impededUserIds: ['IDs impedidos', 'identities'], scopeStart: ['Início do acesso atribuído', 'date'], scopeEnd: ['Fim do acesso atribuído', 'date'], reconciledDate: ['Data da conciliação', 'date']
    },
    events: { requestId: ['Solicitação vinculada', 'requests'], relatedEventId: ['Marco relacionado', 'events'], endDate: ['Fim', 'date'], participantType: ['Tipo de participação', 'participantType'], hours: ['Horas certificadas', 'number'] },
    rules: { effectiveUntil: ['Fim de vigência', 'date'], previousRuleId: ['Versão anterior', 'rules'], effect: ['Efeito previsto'] },
    alumni: { officialRef: ['Fonte de verificação'], visibility: ['Visibilidade', 'alumniVisibility'] },
    impacts: { officialRef: ['Referência verificável'], methodology: ['Método de medição', 'textarea'] },
    snapshots: { previousSnapshotId: ['Instantâneo retificado', 'snapshots'] }
  };

  function fields(collection) {
    const definition = Domain.collections[collection];
    const extra = additionalFields[collection] || {};
    return [...schema[collection].fields.filter(field => Object.hasOwn(definition.fields, field.name)), ...Object.entries(extra)
      .filter(([name]) => Object.hasOwn(definition.fields, name)).map(([name, [label, type]]) => ({ name, label, type: type || 'text' }))]
      .map(field => ({ ...field, required: field.required || definition.required.includes(field.name) }));
  }

  function currentPage() {
    const fragment = location.hash.slice(1).split('/')[0];
    if (fragment === 'main-content') return state.page;
    return Object.hasOwn(pages, fragment) ? fragment : 'overview';
  }

  function toast(message, error = false) {
    const target = get('toast');
    target.textContent = message;
    target.classList.toggle('error', error);
    target.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { target.hidden = true; }, error ? 7500 : 3800);
  }

  function showDialog(title, body, actions = '') {
    dialog.innerHTML = '<div class="dialog-head"><h2 id="dialog-title">' + escape(title) + '</h2>' +
      '<button class="icon-button header-icon" type="button" aria-label="Fechar" data-action="close">' + icon('close') + '</button></div>' +
      '<div class="dialog-body">' + body + '</div>' + (actions ? '<div class="dialog-foot">' + actions + '</div>' : '');
    if (!dialog.open) dialog.showModal();
  }

  function renderShell() {
    const alerts = state.metrics?.alerts?.length || 0;
    const open = state.metrics?.counts?.openRequests || 0;
    const groups = Array.from(new Set(Object.values(pages).map(item => item.group)));
    get('navigation').innerHTML = state.user ? groups.map(group => '<div class="nav-group"><p class="nav-label">' + group + '</p>' +
      Object.entries(pages).filter(([, item]) => item.group === group).map(([key, item]) =>
        '<a class="nav-link' + (state.page === key ? ' active' : '') + '" href="' + route(key) + '"' + (state.page === key ? ' aria-current="page"' : '') + '>' +
        icon(item.icon) + '<span>' + escape(item.title) + '</span>' + (key === 'requests' && open ? '<span class="pill neutral">' + open + '</span>' : '') + '</a>'
      ).join('') + '</div>').join('') : '';
    get('sidebar-foot').innerHTML = '<a class="nav-link" href="https://cursos.unipampa.edu.br/cursos/ppges/" target="_blank" rel="noopener">' + icon('external') + ' <span>Portal do PPGES</span></a>' +
      '<div class="environment"><span class="environment-dot"></span><span>' + (usingDemo ? 'Ambiente de demonstração' : 'Ambiente institucional') + '</span></div>';
    const menu = '<button class="mobile-menu icon-button" type="button" data-action="menu" aria-label="Abrir menu" aria-controls="sidebar" aria-expanded="' + (get('shell').dataset.menu === 'open') + '">' + icon('menu') + '</button>';
    get('topbar').innerHTML = '<div class="topbar-left">' + menu + '<span class="topbar-title">SIGA <span class="muted">/</span> PPGES</span></div>' +
      (state.user ? '<div class="topbar-actions"><button class="header-icon icon-button" type="button" data-action="search" aria-label="Buscar registros" title="Buscar registros">' + icon('search') + '</button>' +
      '<button class="header-icon icon-button notification' + (alerts ? ' has-alert' : '') + '" type="button" data-action="alerts" aria-label="Alertas' + (alerts ? ' (' + alerts + ')' : '') + '" title="Alertas">' + icon('bell') + '</button>' +
      '<button class="user-control" type="button" data-action="profile" aria-label="Perfil e acesso"><span class="avatar">' + escape(initials(state.user.name)) + '</span><span class="user-meta"><strong>' + escape(state.user.name) + '</strong><small>' + labelRole(role()) + '</small></span>' + icon('down') + '</button></div>' : '');
  }

  function pageHeader(title, description, actions = '') {
    return '<div class="breadcrumbs"><a href="#overview">SIGA PPGES</a> ' + icon('chevron') + ' <span>' + escape(title) + '</span></div>' +
      '<header class="page-head"><div><h1>' + escape(title) + '</h1><p>' + escape(description) + '</p></div><div class="page-actions">' + actions + '</div></header>';
  }

  const tabButton = (key, title, selected) => '<button class="tab' + (key === selected ? ' active' : '') + '" type="button" data-action="tab" data-tab="' + key + '" aria-pressed="' + (key === selected) + '">' + escape(title) + '</button>';

  function tabs(items, selected) {
    return '<div class="section-nav" aria-label="Visualizações">' + Object.entries(items).map(([key, label]) => tabButton(key, label, selected)).join('') + '</div>';
  }

  function canCreate(collection, defaults = {}) {
    const own = state.records.students.find(student => student.id === state.user.id || normalized(student.email) === normalized(state.user.email));
    const ownFaculty = state.records.faculty.find(docent => docent.id === state.user.id || docent.userId === state.user.id);
    if (['conselho', 'avaliador', 'comissao', 'administrador'].includes(role())) return false;
    if (role() === 'egresso') return collection === 'alumni';
    return state.writable(collection, { studentId: own?.id || state.records.students[0]?.id || '', authorIds: ownFaculty ? [ownFaculty.id] : [], ...defaults });
  }

  function addButton(collection, defaults = {}, title) {
    if (!canCreate(collection, defaults)) return '';
    return button('new', title || createLabels[collection], 'plus', 'primary', rowAction(collection, '') +
      Object.entries(defaults).map(([field, value]) => ' data-default-' + field.toLowerCase() + '="' + escape(value) + '"').join(''));
  }

  function filters(collection, label = 'Buscar registros') {
    const statuses = Domain.collections[collection]?.statuses || [];
    return '<div class="toolbar"><label class="filter search-field">' + icon('search') + '<span class="sr-only">' + escape(label) +
      '</span><input type="search" id="table-query" value="' + escape(state.query) + '" placeholder="' + escape(label) + '"></label>' +
      (statuses.length ? '<label class="filter"><span class="sr-only">Situação</span><select id="table-status"><option value="">Todas as situações</option>' +
        statuses.map(value => '<option' + (state.filter === value ? ' selected' : '') + '>' + escape(value) + '</option>').join('') + '</select></label>' : '') +
      '<span class="table-count muted" id="table-count"></span></div>';
  }

  function currentRows(collection) {
    const needle = normalized(state.query);
    return [...state.records[collection]].filter(item => !state.filter || item.status === state.filter)
      .filter(item => !needle || normalized([item.title, item.name, item.type, item.registration, item.cohort, item.identifier, item.processId, item.status, item.studentId && labelOf('students', item.studentId, state)].join(' ')).includes(needle))
      .sort((a, b) => collection === 'events' ? String(a.date).localeCompare(b.date) : ['faculty', 'students'].includes(collection) ? a.name.localeCompare(b.name) : String(b.updatedAt).localeCompare(a.updatedAt));
  }

  function table(collection, list, allowOpen = true) {
    if (!list.length) return empty('Nenhum registro encontrado', 'Altere os filtros ou consulte os registros disponíveis para seu perfil.', schema[collection].icon);
    const def = schema[collection];
    const labels = Object.fromEntries(fields(collection).map(field => [field.name, field.label]));
    return '<div class="table-wrap"><table class="data-table"><thead><tr>' +
      def.columns.map(field => '<th scope="col">' + escape(labels[field] || headings[field] || field) + '</th>').join('') + '</tr></thead><tbody>' +
      list.map(item => '<tr>' + def.columns.map((field, index) => '<td>' + (allowOpen && index === 0 ?
        '<button type="button" class="table-link" data-action="view" ' + rowAction(collection, item.id) + '>' + fieldValue(collection, field, item, state) + '</button>' :
        fieldValue(collection, field, item, state)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }

  function recordList(collection) {
    return '<section class="card data-card">' + filters(collection) + '<div id="table-content" data-collection="' + collection + '">' +
      '</div><div id="table-pagination"></div></section>';
  }

  function refreshTable() {
    const target = get('table-content');
    if (!target) return;
    const list = currentRows(target.dataset.collection);
    const size = 25;
    const pages = Math.max(1, Math.ceil(list.length / size));
    state.tablePage = Math.min(state.tablePage, pages - 1);
    const offset = state.tablePage * size;
    target.innerHTML = table(target.dataset.collection, list.slice(offset, offset + size));
    get('table-count').textContent = count(list.length) + (list.length === 1 ? ' registro' : ' registros');
    get('table-pagination').innerHTML = pages > 1 ? '<nav class="table-pagination" aria-label="Paginação">' +
      button('previous-page', 'Anterior', null, 'secondary sm', state.tablePage === 0 ? 'disabled' : '') +
      '<span>Página ' + (state.tablePage + 1) + ' de ' + pages + '</span>' +
      button('next-page', 'Próxima', null, 'secondary sm', state.tablePage + 1 === pages ? 'disabled' : '') + '</nav>' : '';
  }

  function plansPage() {
    const list = state.records.plans;
    const active = row('plans', state.planId) || list[0];
    const selected = state.tab || 'plans';
    let body = recordList('plans');
    if (selected === 'board') {
      if (!active) body = card('Quadro de tarefas', '', empty('Crie ou selecione um plano', 'Os planos visíveis organizam suas tarefas por etapa.', 'plan'));
      else {
        const items = state.records.tasks.filter(item => item.planId === active.id);
        const phases = Domain.collections.tasks.statuses.filter(phase => !['Cancelada', 'Bloqueada'].includes(phase) || items.some(item => item.status === phase));
        body = '<section class="card board-controls"><div class="toolbar"><label class="filter">Plano <select id="plan-select">' +
          list.map(item => '<option value="' + escape(item.id) + '"' + (item.id === active.id ? ' selected' : '') + '>' + escape(item.title) + '</option>').join('') +
          '</select></label><div class="page-actions">' + addButton('tasks', { planId: active.id, studentId: active.studentId }) + '</div></div></section>' +
          '<div class="kanban">' + phases.map(phase => '<section class="kanban-column"><h3>' + escape(phase) + ' <small>' + items.filter(item => item.status === phase).length + '</small></h3>' +
            items.filter(item => item.status === phase).map(item => '<button type="button" class="task" data-action="view" ' + rowAction('tasks', item.id) +
              '><strong>' + escape(item.title) + '</strong><div class="tags">' + pill(item.priority) + '<small>' + escape(date(item.dueDate, { day: 'numeric', month: 'short' })) +
              '</small></div><progress class="progress" aria-label="Progresso" max="100" value="' + Math.min(100, Math.max(0, Number(item.progress) || 0)) + '"></progress></button>').join('') + '</section>').join('') + '</div>';
      }
    }
    if (selected === 'task-list') body = recordList('tasks');
    return pageHeader(pages.plans.title, pages.plans.description, addButton('plans')) + tabs({ plans: 'Planos', board: 'Quadro de tarefas', 'task-list': 'Lista de tarefas' }, selected) + body;
  }

  function reportsPage() {
    const choices = { indicators: 'Indicadores', portfolio: 'Portfólio do ciclo', snapshots: 'Fechamentos', impacts: 'Casos de impacto', alumni: 'Egressos', projects: 'Projetos' };
    const selected = state.tab || 'indicators';
    let body = '';
    const allowed = staff.includes(role()) || role() === 'capes';
    let actions = '';
    if (selected === 'portfolio') {
      if (allowed) {
        const set = new Set(state.metrics.capes.productionIds);
        const list = state.records.productions.filter(item => set.has(item.id));
        body = card('Produções verificadas · ' + state.cycle, 'Base de conferência para curadoria dos destaques', table('productions', list));
        actions = list.length ? button('export-portfolio', 'Exportar portfólio', 'download', 'secondary') : '';
      } else body = card('Portfólio do ciclo', '', empty('Acesso por atribuição', '', 'shield'));
    } else if (selected !== 'indicators') {
      actions = addButton(selected);
      body = recordList(selected);
    } else if (allowed) {
      const metrics = state.metrics.capes;
      const denom = metrics?.n;
      actions = button('export', 'Exportar indicadores', 'download', 'secondary') + addButton('snapshots', {}, 'Criar fechamento');
      body = '<div class="notice">' + icon('chart') + '<div><strong>Projeção de conferência</strong><p>' + escape(metrics?.methodology || 'Os indicadores dependem dos registros confirmados no escopo autorizado.') + '</p></div></div>' +
        '<section class="card"><div class="card-head"><div><h2>Avaliação da área de Computação</h2><p>Ficha profissional · CAPES</p></div>' +
        '<label class="filter"><span class="sr-only">Ciclo</span><select id="cycle"><option' + (state.cycle === '2025–2028' ? ' selected' : '') + '>2025–2028</option><option' + (state.cycle === '2021–2024' ? ' selected' : '') + '>2021–2024</option></select></label></div>' +
        '<div class="dossier-strip"><div><small>Média de permanentes</small><strong>' + (denom == null ? '—' : count(denom)) +
        '</strong></div><div><small>Produções bibliográficas</small><strong>' + count(metrics?.production?.bibliographic) +
        '</strong><small>' + (metrics?.targets?.bibliographic == null ? 'Seleção 4N a conferir' : 'Referência 4N: ' + count(metrics.targets.bibliographic)) +
        '</small></div><div><small>Produções técnicas</small><strong>' + count(metrics?.production?.technical) +
        '</strong><small>' + (metrics?.targets?.technical == null ? 'Seleção M a conferir' : 'Referência M: ' + count(metrics.targets.technical)) + '</small></div></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>Critério</th><th>Indicador</th><th>Valor</th><th>Fonte</th></tr></thead><tbody>' +
        (metrics?.indicators || []).map(item => '<tr><td>' + escape(item.id) + '</td><td><strong>' + escape(item.label) + '</strong></td><td>' +
          (item.value == null ? 'A conferir' : count(item.value)) + '</td><td>' + escape(item.source) + '</td></tr>').join('') + '</tbody></table></div></section>';
    } else body = card('Indicadores do programa', '', empty('Acesso por atribuição', 'A conferência da avaliação é destinada aos perfis institucionais responsáveis.', 'shield'));
    return pageHeader(pages.reports.title, pages.reports.description, actions) + tabs(choices, selected) + body;
  }

  function settingsPage() {
    const choice = state.tab || 'rules';
    let body = choice === 'processes' ? '' : recordList(choice);
    let actions = choice === 'processes' ? '' : addButton(choice);
    if (choice === 'processes') {
      actions = '';
      body = '<section class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>Identificador</th><th>Processo</th><th>Prioridade</th><th>Ação</th></tr></thead><tbody>' +
        Domain.processes.map(item => '<tr><td>' + escape(item.id) + '</td><td><strong>' + escape(item.title) + '</strong></td><td>' + pill(item.priority) + '</td><td>' +
          (canCreate('requests') ? button('new-request', 'Novo protocolo', null, 'ghost sm', 'data-process="' + item.id + '"') : '—') + '</td></tr>').join('') + '</tbody></table></div></section>';
    }
    return pageHeader(pages.settings.title, pages.settings.description, actions) +
      tabs({ rules: 'Normas e versões', processes: 'Catálogo de processos', audit: 'Auditoria' }, choice) + body;
  }

  function render() {
    renderShell();
    if (!state.user) {
      main.innerHTML = '<section class="login-card"><img src="assets/ppges-horizontal.png" alt="PPGES"><h1>Gestão acadêmica do PPGES</h1>' +
        '<p>Acesse com sua conta institucional da UNIPAMPA.</p>' +
        button('login', state.ready ? 'Entrar com Google' : 'Preparando conexão…', 'shield', 'primary', state.ready ? '' : 'disabled') +
        (state.connectionError ? '<div class="notice">' + escape(state.connectionError) + '</div>' : '') + '</section>';
      return;
    }
    const page = pages[state.page];
    if (state.page === 'overview') main.innerHTML = UI.overview(state);
    else if (state.page === 'plans') main.innerHTML = plansPage();
    else if (state.page === 'reports') main.innerHTML = reportsPage();
    else if (state.page === 'settings') main.innerHTML = settingsPage();
    else if (state.page === 'faculty' && Domain.collections.orientations) {
      const selected = state.tab || 'faculty';
      main.innerHTML = pageHeader(page.title, page.description, addButton(selected)) +
        tabs({ faculty: 'Docentes', orientations: 'Coorientações' }, selected) + recordList(selected);
    }
    else {
      const importButton = state.page === 'students' && staff.includes(role()) ?
        button('import', 'Importar conferência', 'download', 'secondary') : '';
      main.innerHTML = pageHeader(page.title, page.description, importButton + addButton(page.collection)) + recordList(page.collection);
    }
    refreshTable();
  }

  async function sync() {
    const info = await service.state();
    state.user = info.user;
    state.records = { ...blank(), ...info.records };
    const operations = { 'record.save': 'Registro atualizado', 'evidence.upload': 'Evidência anexada', 'evidence.open': 'Evidência consultada' };
    state.records.audit = state.records.audit.map(item => ({
      ...item, role: item.role || item.actorRole, date: item.date || item.timestamp,
      operation: item.operation || operations[item.action] || item.action,
      title: item.title || row(item.collection, item.recordId)?.[schema[item.collection]?.title] || item.recordId
    }));
    state.metrics = Domain.derive(state.records, null, today(), state.cycle);
    render();
  }

  function dossier(collection, record) {
    const attrs = rowAction(collection, record.id);
    const allowed = state.writable(collection, record);
    const terminal = collection === 'requests' && ['Encerrado', 'Arquivado'].includes(record.status);
    const approved = collection === 'plans' && record.status === 'Aprovado';
    const frozen = collection === 'snapshots' && record.status === 'Enviado';
    const rows = fields(collection).filter(field => record[field.name] !== '' && record[field.name] != null && (!Array.isArray(record[field.name]) || record[field.name].length));
    let body = '<dl class="record-details">' + rows.map(field => '<div><dt>' + escape(field.label) + '</dt><dd>' + fieldValue(collection, field.name, record, state) + '</dd></div>').join('') + '</dl>';
    if (collection === 'students') {
      const profile = state.metrics.dossiers.find(item => item.studentId === record.id);
      if (profile) {
        body += '<section class="detail-section"><h3>Integralização</h3><div class="dossier-strip"><div><small>Créditos conciliados</small><strong>' + count(profile.officialCredits) +
          '</strong></div><div><small>Créditos pendentes</small><strong>' + count(profile.pendingCredits) + '</strong></div><div><small>Prazo acadêmico</small><strong>' +
          escape(profile.daysRemaining == null ? 'Indeterminado' : profile.daysRemaining + ' dias') + '</strong></div></div><div class="requirements">' +
          profile.requirements.map(item => '<div class="list-row"><span>' + escape(item.label) + '</span>' + pill(item.status) + '</div>').join('') + '</div></section>';
      }
      for (const [label, key] of [['Coorientações', 'orientations'], ['Histórico de créditos', 'credits'], ['Solicitações', 'requests'], ['Produções', 'productions'], ['Marcos', 'events']]) {
        const items = state.records[key].filter(item => item.studentId === record.id);
        if (items.length) body += '<section class="detail-section"><h3>' + label + '</h3>' + table(key, items) + '</section>';
      }
    }
    if (collection === 'faculty') {
      const advisees = state.records.students.filter(student => student.advisorId === record.id);
      const coadvisories = state.records.orientations.filter(item => item.facultyId === record.id);
      const produced = state.records.productions.filter(product => product.authorIds?.includes(record.id));
      if (advisees.length) body += '<section class="detail-section"><h3>Orientandos</h3>' + table('students', advisees) + '</section>';
      if (coadvisories.length) body += '<section class="detail-section"><h3>Coorientações</h3>' + table('orientations', coadvisories) + '</section>';
      if (produced.length) body += '<section class="detail-section"><h3>Produções em coautoria</h3>' + table('productions', produced) + '</section>';
    }
    if (collection === 'requests') {
      const list = state.records.credits.filter(item => item.requestId === record.id);
      if (list.length) body += '<section class="detail-section"><h3>Efeito na integralização</h3>' + table('credits', list) + '</section>';
      const specific = (Domain.processFields?.[record.processId] || []).filter(field => record.processData?.[field.key] !== undefined && record.processData[field.key] !== '');
      if (specific.length) body += '<section class="detail-section"><h3>Dados do processo</h3><dl class="record-details">' +
        specific.map(field => '<div><dt>' + escape(field.label) + '</dt><dd>' + escape(field.type === 'date' ? date(record.processData[field.key]) : record.processData[field.key]) + '</dd></div>').join('') +
        '</dl></section>';
      if (record.status) body += '<p class="muted detail-section">Protocolo ' + escape(record.id) + ' · versão ' + count(record.version) + '</p>';
    }
    const snapshot = collection === 'snapshots' ? readSnapshot(record) : null;
    if (snapshot) {
      body += '<section class="detail-section"><h3>Indicadores na data de corte</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>Critério</th><th>Indicador</th><th>Valor</th></tr></thead><tbody>' +
        snapshot.indicators.map(item => '<tr><td>' + escape(item.id) + '</td><td>' + escape(item.label) + '</td><td>' +
          (item.value == null ? 'A conferir' : count(item.value)) + '</td></tr>').join('') + '</tbody></table></div></section>';
    }
    const evidence = state.records.evidence.filter(item => item.collection === collection && item.recordId === record.id);
    if (evidence.length || canAttach(collection, record)) {
      body += '<section class="detail-section"><h3>Evidências</h3>' + evidence.map(item => button('open-evidence', item.name, 'download', 'ghost sm', rowAction('evidence', item.id))).join('') +
        (canAttach(collection, record) ? '<form class="upload-form" id="upload-form" ' + attrs + '><label class="field"><span>Anexar PDF, PNG ou JPEG de até 5 MB</span><input name="file" type="file" accept=".pdf,.png,.jpg,.jpeg" required></label><button class="button secondary sm">Enviar evidência</button><p class="form-error" hidden role="alert"></p></form>' : '') + '</section>';
    }
    let actions = (allowed && !terminal && !approved && !frozen) ? button('edit', 'Editar registro', 'edit', 'primary', attrs) : '';
    if (snapshot) actions += button('download-snapshot', 'Exportar fechamento', 'download', 'secondary', attrs);
    if (collection === 'events' && calendarEligible(record)) actions += button('download-event', 'Baixar para agenda', 'calendar', 'secondary', attrs);
    if (staff.includes(role()) && acted(collection) && record.version > 1) actions += button('history', 'Versões', 'clock', 'secondary', attrs);
    if (collection === 'students' && canCreate('credits')) actions += button('new', 'Lançar crédito oficial', 'plus', 'secondary', rowAction('credits', '') + ' data-default-studentid="' + escape(record.id) + '"');
    if (collection === 'plans') {
      actions += button('board', 'Abrir quadro de tarefas', 'plan', 'secondary', attrs);
      if (approved && allowed) actions += button('revise-plan', 'Propor revisão', null, 'secondary', attrs);
    }
    if (collection === 'productions' && canCreate('requests', { studentId: record.studentId }) && record.status === 'Confirmada' && record.studentId) {
      actions += button('credit-request', 'Solicitar aproveitamento', 'plus', 'secondary', attrs);
    }
    if (collection === 'requests' && terminal && canCreate('requests', { studentId: record.studentId })) {
      actions += button('related-request', 'Novo protocolo relacionado', 'plus', 'secondary', attrs);
    }
    const title = collection === 'orientations' ? 'Coorientação' : record[schema[collection].title];
    showDialog(title || record.title || schema[collection].one, body || empty('Registro disponível'), actions);
  }

  function canAttach(collection, record) {
    return Domain.canUpload ? Domain.canUpload(state.user, collection, record, state.records) : state.writable(collection, record);
  }

  function formOptions(field, collection, record, original) {
    const type = field.type;
    if (type === 'status') {
      const statuses = Domain.collections[collection].statuses;
      if (collection === 'requests') {
        if (!original) return ['Rascunho', 'Protocolado'];
        const edges = Domain.requestTransitions[original.status] || [];
        const allowed = staff.includes(role()) ? edges : role() === 'discente' ? edges.filter(item => ['Protocolado', 'Em instrução', 'Em recurso'].includes(item)) : [];
        return [original.status, ...allowed];
      }
      return statuses;
    }
    if (type === 'process') return Domain.processes.map(item => [item.id, item.id + ' · ' + item.title]);
    if (type === 'decision') return ['Deferido', 'Parcial', 'Indeferido'];
    if (type === 'priority') return ['Baixa', 'Média', 'Alta'];
    if (type === 'scope*') return [
      ['plans', 'Consultar plano'], ['tasks', 'Consultar tarefas'], ['tasks.write', 'Acompanhar tarefas'],
      ['productions', 'Consultar produções'], ['requests', 'Consultar solicitações'], ['requests.opinion', 'Emitir parecer quando atribuído'], ['events', 'Consultar marcos']
    ];
    if (type === 'participantType') return ['Apresentador', 'Ouvinte', 'Organizador', 'Avaliador'];
    if (type === 'alumniVisibility') return ['Titular', 'Interna'];
    if (type === 'productionType') return ['Artigo', 'Livro', 'Capítulo', 'Software', 'Patente', 'Base de dados', 'Produto técnico', 'Outro'];
    if (type === 'eventType') return ['Proficiência', 'Qualificação', 'Defesa', 'Depósito', 'Homologação', 'Titulação', 'Seminário de andamento', 'Estágio de docência', 'Licença', 'Trancamento', 'Retorno', 'Desligamento', 'Oferta', 'Outro'];
    const key = type.replace('*', '');
    if (!Object.hasOwn(schema, key)) return null;
    return state.records[key].filter(item => item.id !== original?.id || key !== collection)
      .filter(item => type !== 'tasks' || item.planId === record.planId)
      .filter(item => type !== 'rules' || collection !== 'requests' || item.status === 'Vigente')
      .map(item => [item.id, item[schema[key].title]]);
  }

  function renderField(field, collection, record, original) {
    const name = field.name;
    const value = record[name];
    const options = formOptions(field, collection, record, original);
    const multiple = field.type.endsWith('*');
    const label = '<span>' + escape(field.label) + (field.required ? ' <span aria-hidden="true">*</span>' : '') + '</span>';
    const attrs = 'name="' + name + '"' + (field.required ? ' required' : '');
    let input;
    if (options) {
      const pairs = options.map(option => Array.isArray(option) ? option : [option, option]);
      const values = Array.isArray(value) ? value : [value];
      for (const preserved of values.filter(Boolean)) {
        if (!pairs.some(([id]) => id === preserved)) pairs.push([preserved, schema[field.type] || multiple ? 'Valor vinculado' : preserved]);
      }
      const placeholder = !multiple && (field.type !== 'status' || !value) ? '<option value="">Selecione</option>' : '';
      input = '<select ' + attrs + (multiple ? ' multiple size="4"' : '') + '>' + placeholder + pairs.map(([id, text]) =>
        '<option value="' + escape(id) + '"' + (values.includes(id) ? ' selected' : '') + '>' + escape(text) + '</option>').join('') + '</select>';
    } else if (field.type === 'textarea') input = '<textarea rows="3" ' + attrs + '>' + escape(value) + '</textarea>';
    else input = '<input type="' + (['number', 'email', 'date'].includes(field.type) ? field.type : 'text') + '" ' + attrs +
      (field.type === 'number' ? ' step="any"' : '') + ' value="' + escape(Array.isArray(value) ? value.join(', ') : value) + '">';
    return '<label class="field' + (field.type === 'textarea' ? ' field-wide' : '') + '" data-field="' + name + '">' + label + input + '</label>';
  }

  function formFields(collection, original) {
    const all = fields(collection);
    if (collection === 'alumni' && role() === 'egresso') return all.filter(field => !['studentId', 'status', 'visibility', 'officialRef'].includes(field.name));
    if (collection !== 'requests') return all;
    const substantive = ['studentId', 'processId', 'type', 'title', 'productionId', 'description', 'ruleId', 'relatedRequestId', 'evidenceRef'];
    if (!staff.includes(role()) && role() !== 'discente') return all.filter(field => field.name === 'opinion');
    if (role() === 'discente') {
      if (!original || ['Rascunho', 'Em diligência'].includes(original.status)) return all.filter(field => substantive.includes(field.name) || field.name === 'status');
      if (original.status === 'Decidido') return all.filter(field => ['status', 'reason'].includes(field.name));
      return [];
    }
    if (!original || ['Rascunho', 'Em diligência'].includes(original.status)) return all.filter(field =>
      substantive.includes(field.name) || ['status', 'opinion', 'reason'].includes(field.name));
    return all.filter(field => !substantive.includes(field.name));
  }

  function openForm(collection, original = null, defaults = {}) {
    const guess = state.records.students.find(student => student.id === state.user.id || normalized(student.email) === normalized(state.user.email));
    const faculty = state.records.faculty.find(docent => docent.id === state.user.id || docent.userId === state.user.id);
    const source = {
      ...(role() === 'discente' ? { studentId: guess?.id || '' } : {}),
      ...(collection === 'productions' && faculty ? { authorIds: [faculty.id] } : {}),
      ...defaults, ...original
    };
    const modelFields = formFields(collection, original);
    if (!modelFields.length) return toast('Este registro aguarda a atuação do perfil responsável.', true);
    if (!source.status) source.status = Domain.collections[collection].statuses[0];
    if (collection === 'snapshots') Object.assign(source, { cycle: source.cycle || state.cycle, date: source.date || today() });
    if (collection === 'requests' && source.processId) source.type ||= processLabel(source.processId);
    const help = collection === 'requests' ? '<p class="muted form-intro">Use a referência do ato do órgão competente ao registrar uma decisão. Créditos deferidos exigem a quantidade registrada no ato.</p>' : '';
    const form = '<form id="record-form" ' + rowAction(collection, original?.id || '') + '>' + help + '<div class="fields">' +
      modelFields.map(field => renderField(field, collection, source, original)).join('') + '</div>' +
      (modelFields.some(field => field.name === 'processId') ? '<div id="process-fields"></div>' : '') +
      '<p class="form-error" hidden role="alert"></p></form>';
    showDialog(original ? 'Editar ' + schema[collection].one.toLowerCase() : createLabels[collection], form,
      button('close', 'Cancelar', null, 'secondary') + '<button type="submit" class="button primary" form="record-form">Salvar registro</button>');
    const element = get('record-form');
    element.requestId = createId();
    element.data = source;
    element.modelFields = modelFields;
    renderProcessFields(element);
    filterDecisionFields();
  }

  function renderProcessFields(form) {
    const container = get('process-fields');
    if (!container) return;
    const id = form.elements.processId?.value;
    const list = Domain.processFields?.[id] || [];
    const saved = id === form.data.processId ? form.data.processData || {} : {};
    container.innerHTML = list.length ? '<fieldset class="process-fields"><legend>Dados específicos do processo</legend><div class="fields">' + list.map(field => {
      const name = 'process_' + field.key;
      const value = saved[field.key] ?? '';
      const input = field.type === 'select' ? '<select name="' + name + '"><option value="">Selecione</option>' +
        field.options.map(option => '<option' + (option === value ? ' selected' : '') + '>' + escape(option) + '</option>').join('') + '</select>' :
        field.type === 'textarea' ? '<textarea name="' + name + '" rows="3">' + escape(value) + '</textarea>' :
          '<input name="' + name + '" type="' + field.type + '" value="' + escape(value) + '"' + (field.type === 'number' ? ' step="any"' : '') + '>';
      return '<label class="field' + (field.type === 'textarea' ? ' field-wide' : '') + '"><span>' + escape(field.label) + '</span>' + input + '</label>';
    }).join('') + '</div></fieldset>' : '';
  }

  function filterDecisionFields() {
    const form = get('record-form');
    if (!form || form.dataset.collection !== 'requests') return;
    const stage = form.elements.status?.value;
    const process = form.elements.processId?.value || form.data.processId;
    const show = (name, visible) => {
      const field = form.querySelector('[data-field="' + name + '"]');
      if (!field) return;
      field.hidden = !visible;
      field.querySelector('input,select,textarea').disabled = !visible;
    };
    for (const name of ['decision', 'decisionRef', 'officialAuthority']) show(name, stage === 'Decidido');
    show('credits', stage === 'Decidido' && process === 'PROC-008' && ['Deferido', 'Parcial'].includes(form.elements.decision?.value));
    show('effectDueDate', stage === 'Decidido' && process === 'PROC-016' && ['Deferido', 'Parcial'].includes(form.elements.decision?.value));
    show('provisionalRef', stage === 'Provisório');
    show('officialRef', ['Em conciliação', 'Encerrado'].includes(stage));
    show('reconciledDate', ['Em conciliação', 'Encerrado'].includes(stage));
    show('productionId', ['PROC-007', 'PROC-008', 'PROC-013', 'PROC-028'].includes(process));
    for (const name of ['assignedUserIds', 'impededUserIds', 'scopeStart', 'scopeEnd']) show(name, ['Apto para pauta', 'Provisório', 'Decidido', 'Em recurso'].includes(stage));
  }

  function formRecord(form) {
    const values = new FormData(form);
    const record = { ...form.data };
    for (const field of form.modelFields) {
      if (!values.has(field.name) && !field.type.endsWith('*')) continue;
      const input = form.elements[field.name];
      if (input.disabled) continue;
      const value = String(values.get(field.name) || '').trim();
      if (field.type.endsWith('*')) record[field.name] = values.getAll(field.name);
      else if (field.type === 'identities') record[field.name] = value.split(',').map(item => item.trim()).filter(Boolean);
      else if (field.type === 'number' && value !== '') record[field.name] = Number(value);
      else record[field.name] = value;
    }
    if (form.dataset.collection === 'requests') {
      record.type ||= processLabel(record.processId);
      if (!form.dataset.id && !record.description) throw new Error('Descreva os dados do pedido.');
      if (get('process-fields')) record.processData = Object.fromEntries((Domain.processFields?.[record.processId] || []).map(field => {
        const value = String(values.get('process_' + field.key) || '').trim();
        return [field.key, field.type === 'number' && value !== '' ? Number(value) : value];
      }));
    }
    return record;
  }

  function makeCSV(lines, filename) {
    const safe = value => {
      let text = String(value ?? '').replace(/[\r\n]+/g, ' ');
      if (/^\s*[=+\-@]/.test(text)) text = "'" + text;
      return '"' + text.replaceAll('"', '""') + '"';
    };
    download(new Blob(['\ufeff' + lines.map(line => line.map(safe).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), filename);
  }

  function exportCSV(metrics = state.metrics.capes, filename = 'ppges-indicadores-' + metrics.cycle + '.csv') {
    makeCSV([['Ciclo', 'Data de corte', 'Identificador', 'Indicador', 'Valor', 'Fonte'],
      ...metrics.indicators.map(item => [metrics.cycle, metrics.date, item.id, item.label, item.value ?? 'A conferir', item.source])],
    filename);
  }

  function readSnapshot(record) {
    try {
      const data = JSON.parse(record.summary);
      return Array.isArray(data.indicators) ? data : null;
    } catch { return null; }
  }

  function calendarEligible(record) {
    return ['Qualificação', 'Defesa', 'Seminário de andamento', 'Seminário'].includes(record.type) &&
      ['Planejado', 'Confirmado'].includes(record.status) && /^\d{4}-\d{2}-\d{2}$/.test(record.date || '');
  }

  function exportEvent(record) {
    if (!calendarEligible(record)) return;
    const format = value => value.replaceAll('-', '');
    const safe = value => String(value).replace(/\\/g, '\\\\').replace(/\r?\n|\r/g, '\\n').replace(/[,;]/g, '\\$&');
    const milliseconds = Date.parse((record.endDate || record.date) + 'T00:00:00Z') + 86400000;
    const end = format(new Date(milliseconds).toISOString().slice(0, 10));
    const fields = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SIGA PPGES//Calendario academico//PT-BR', 'BEGIN:VEVENT',
      'UID:' + encodeURIComponent(record.id) + '@siga-ppges', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''),
      'DTSTART;VALUE=DATE:' + format(record.date), 'DTEND;VALUE=DATE:' + end, 'SUMMARY:' + safe(record.type),
      'CLASS:PRIVATE', 'END:VEVENT', 'END:VCALENDAR', ''];
    download(new Blob([fields.join('\r\n')], { type: 'text/calendar;charset=utf-8' }), 'ppges-marco.ics');
  }

  function exportPortfolio() {
    const ids = new Set(state.metrics.capes.productionIds);
    const rows = state.records.productions.filter(item => ids.has(item.id));
    makeCSV([['Ciclo', 'Tipo', 'Identificador', 'Título', 'Veículo', 'Data', 'Classificação', 'Docentes autores', 'Discentes autores', 'Projeto'],
      ...rows.map(item => [state.cycle, item.type, item.identifier, item.title, item.vehicle, item.date, item.classification,
        (item.authorIds || []).map(id => labelOf('faculty', id, state)).join(', '),
        [...new Set([item.studentId, ...(item.coauthorStudentIds || [])].filter(Boolean))].map(id => labelOf('students', id, state)).join(', '),
        labelOf('projects', item.projectId, state)])], 'ppges-portfolio-' + state.cycle + '.csv');
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function importDialog() {
    stagedImport = null;
    showDialog('Conferir dados oficiais', '<p class="muted">Use um extrato autorizado. Ajuste o arquivo ao modelo, revise a prévia e confirme os lançamentos válidos.</p>' +
      '<form id="import-form"><div class="fields"><label class="field"><span>Dados a importar</span><select name="collection"><option value="students">Vínculos de discentes</option><option value="credits">Créditos oficiais</option></select></label>' +
      '<label class="field"><span>Arquivo CSV em UTF-8</span><input name="source" type="file" accept=".csv,text/csv" required></label></div>' +
      '<div class="page-actions">' + button('import-template', 'Baixar modelo', 'download', 'ghost') + '<button class="button secondary">Conferir arquivo</button></div><p class="form-error" role="alert" hidden></p></form>');
  }

  async function importPreview(form) {
    const file = form.elements.source.files[0];
    if (!file || file.size > 1024 * 1024) throw new Error('Selecione um CSV de até 1 MB.');
    const collection = form.elements.collection.value;
    const items = imports.stage(collection, await file.text(), state.records, state.user);
    const valid = items.filter(item => item.record).length;
    stagedImport = { collection, items };
    showDialog('Prévia da conferência', '<p class="muted">' + valid + ' linha(s) apta(s). Linhas com erro ou já conciliadas serão ignoradas.</p>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>Linha</th><th>Registro</th><th>Conferência</th></tr></thead><tbody>' +
      items.map(item => '<tr><td>' + item.line + '</td><td>' + escape(item.label || '—') + '</td><td>' + escape(item.error || (item.skipped ? 'Já consta no sistema' : 'Apta')) + '</td></tr>').join('') +
      '</tbody></table></div>', button('import', 'Escolher outro arquivo', null, 'secondary') +
      (valid ? button('import-confirm', 'Confirmar linhas aptas', 'check', 'primary') : ''));
  }

  async function importConfirm(target) {
    if (!stagedImport || !staff.includes(role())) return;
    const { collection, items } = stagedImport;
    target.disabled = true;
    let completed = 0;
    const errors = [];
    for (const item of items.filter(item => item.record && !item.committed)) {
      try {
        await service.save({ collection, record: item.record, expectedVersion: item.expectedVersion, requestId: item.requestId });
        item.committed = true;
        completed++;
      } catch (error) {
        errors.push('Linha ' + item.line + ': ' + (error.message || 'falha na importação'));
        if (['UNAUTHENTICATED', 'TIMEOUT', 'BUSY', 'SERVICE_ERROR'].includes(error.code)) break;
      }
    }
    await sync();
    showDialog('Resultado da importação', '<p>' + completed + ' registro(s) confirmado(s) nesta tentativa.</p>' +
      (errors.length ? '<ul>' + errors.map(error => '<li>' + escape(error) + '</li>').join('') + '</ul>' : ''),
    errors.length ? button('import-confirm', 'Repetir pendências', 'refresh', 'secondary') : button('close', 'Concluir', 'check', 'primary'));
  }

  async function showHistory(collection, record, cursor) {
    const result = await service.history(collection, record.id, cursor);
    const list = result.records || [];
    showDialog('Versões do registro', list.length ? list.map(version => '<section class="detail-section"><h3>Versão ' + count(version.version) +
      ' <span class="muted">' + escape(date(version.updatedAt)) + '</span></h3><dl class="record-details">' + fields(collection)
        .filter(field => version[field.name] != null && version[field.name] !== '').map(field =>
          '<div><dt>' + escape(field.label) + '</dt><dd>' + fieldValue(collection, field.name, version, state) + '</dd></div>').join('') +
        '</dl></section>').join('') : empty('Nenhuma versão anterior disponível', '', 'clock'),
    button('view', 'Voltar ao registro', null, 'secondary', rowAction(collection, record.id)) +
    (result.nextVersion ? button('history', 'Versões mais antigas', 'clock', 'secondary', rowAction(collection, record.id) + ' data-cursor="' + Number(result.nextVersion) + '"') : ''));
  }

  function showSearch() {
    showDialog('Buscar no SIGA PPGES', '<label class="field"><span>Nome, matrícula, título ou processo</span><input id="search-all" type="search" autocomplete="off" placeholder="Digite pelo menos dois caracteres"></label><div id="search-results"></div>');
    get('search-all').focus();
  }

  function searchAll(query) {
    const target = get('search-results');
    const term = normalized(query);
    if (term.length < 2) {
      target.textContent = '';
      return;
    }
    const matches = Object.entries(schema).filter(([key]) => key !== 'audit').flatMap(([key, config]) =>
      state.records[key].filter(item => normalized([item[config.title], item.registration, item.identifier, item.processId].join(' ')).includes(term))
        .map(item => ({ key, item, config }))).slice(0, 20);
    target.innerHTML = matches.length ? matches.map(({ key, item, config }) => '<button type="button" class="list-row" data-action="view" ' + rowAction(key, item.id) + '><span class="row-icon">' +
      icon(config.icon) + '</span><span class="row-text"><strong>' + escape(item[config.title]) + '</strong><small>' + config.many + '</small></span></button>').join('') :
      empty('Nenhum resultado no seu escopo', 'Experimente outro termo.', 'search');
  }

  function showAlerts() {
    const alerts = state.metrics.alerts || [];
    showDialog('Alertas acadêmicos', alerts.length ? alerts.map(item =>
      '<button class="list-row" type="button" data-action="view" ' + rowAction('students', item.studentId) + '><span class="row-icon">' + icon('alert') +
      '</span><span class="row-text"><strong>' + escape(labelOf('students', item.studentId, state)) + '</strong><small>' + escape(item.label) +
      (item.daysRemaining == null ? '' : ' · ' + item.daysRemaining + ' dias') + '</small></span></button>').join('') :
      empty('Nenhum alerta no seu escopo', 'Os prazos oficiais e os dados do percurso alimentam esta lista.', 'bell'));
  }

  function showProfile() {
    const roles = usingDemo ? Object.keys(window.PPGES_DEMO.people) : state.user.roles || [role()];
    const switcher = roles.length > 1 ? '<label class="field"><span>' + (usingDemo ? 'Simular perfil' : 'Perfil efetivo') + '</span><select id="role-select">' +
      roles.map(item => '<option value="' + escape(item) + '"' + (item === role() ? ' selected' : '') + '>' + labelRole(item) + '</option>').join('') + '</select></label>' : '';
    const note = usingDemo ? '<div class="notice">' + icon('shield') + '<div><strong>Dados fictícios</strong><p>Use apenas exemplos. Os registros ficam na sessão deste navegador.</p></div></div>' : '';
    showDialog('Perfil e acesso', '<div class="profile-detail"><span class="avatar">' + escape(initials(state.user.name)) + '</span><div><strong>' + escape(state.user.name) +
      '</strong><p>' + escape(labelRole(role())) + '</p></div></div>' + note + switcher, usingDemo ?
      button('confirm-reset', 'Restaurar dados de exemplo', 'refresh', 'secondary') :
      button('refresh', 'Atualizar dados', 'refresh', 'secondary') + button('logout', 'Sair da conta', null, 'secondary'));
  }

  function setPage(page, tab = '') {
    state.page = page;
    state.tab = tab;
    state.query = '';
    state.filter = '';
    state.tablePage = 0;
    get('shell').dataset.menu = 'closed';
    if (location.hash !== route(page)) history.pushState(null, '', route(page));
    render();
  }

  const actions = {
    close: () => dialog.close(),
    menu: () => {
      const shell = get('shell');
      shell.dataset.menu = shell.dataset.menu === 'open' ? 'closed' : 'open';
      renderShell();
      get('topbar').querySelector('.mobile-menu')?.focus();
    },
    search: showSearch,
    alerts: showAlerts,
    profile: showProfile,
    tab: target => setPage(state.page, target.dataset.tab),
    'previous-page': () => { state.tablePage = Math.max(0, state.tablePage - 1); refreshTable(); },
    'next-page': () => { state.tablePage++; refreshTable(); },
    view: (target, collection, record) => { if (record) dossier(collection, record); },
    edit: (target, collection, record) => { if (record) openForm(collection, record); },
    new: (target, collection) => openForm(collection, null, { ...(target.dataset.defaultPlanid ? { planId: target.dataset.defaultPlanid } : {}), ...(target.dataset.defaultStudentid ? { studentId: target.dataset.defaultStudentid } : {}) }),
    'new-request': target => openForm('requests', null, { processId: target.dataset.process || '' }),
    'credit-request': (target, collection, record) => openForm('requests', null, { processId: 'PROC-008', title: 'Aproveitamento de produção', productionId: record.id, studentId: record.studentId }),
    'related-request': (target, collection, record) => openForm('requests', null, { relatedRequestId: record.id, processId: record.processId, productionId: record.productionId, studentId: record.studentId }),
    'revise-plan': (target, collection, record) => openForm('plans', null, { supersedesId: record.id, studentId: record.studentId, title: record.title, description: record.description }),
    board: (target, collection, record) => { state.planId = record.id; dialog.close(); setPage('plans', 'board'); },
    history: (target, collection, record) => showHistory(collection, record, target.dataset.cursor ? Number(target.dataset.cursor) : undefined),
    import: importDialog,
    'import-template': () => {
      const collection = get('import-form').elements.collection.value;
      download(new Blob(['\ufeff' + imports.formats[collection].headers.join(';') + '\r\n'], { type: 'text/csv;charset=utf-8' }), 'ppges-modelo-' + collection + '.csv');
    },
    'import-confirm': importConfirm,
    'open-evidence': async target => {
      const file = await service.open(target.dataset.id);
      const bytes = Uint8Array.from(atob(file.contentBase64), value => value.charCodeAt(0));
      download(new Blob([bytes], { type: file.mimeType }), file.name);
    },
    export: () => exportCSV(),
    'download-snapshot': (target, collection, record) => {
      const snapshot = readSnapshot(record);
      if (snapshot) exportCSV(snapshot, 'ppges-fechamento-' + snapshot.date + '.csv');
    },
    'download-event': (target, collection, record) => exportEvent(record),
    'export-portfolio': exportPortfolio,
    refresh: async () => { await sync(); dialog.close(); toast('Dados atualizados.'); },
    'confirm-reset': () => showDialog('Restaurar dados de exemplo?', '<p>Isso apaga as alterações de demonstração feitas nesta sessão.</p>',
      button('close', 'Cancelar', null, 'secondary') + button('reset', 'Restaurar', 'refresh', 'danger')),
    reset: async () => { service.reset(); dialog.close(); await sync(); setPage('overview'); toast('Dados de exemplo restaurados.'); },
    login: async () => {
      try { state.user = await service.login(); await sync(); }
      catch (error) { service.prepare().then(() => { state.ready = true; render(); }).catch(() => {}); throw error; }
    },
    logout: async () => {
      await service.logout();
      dialog.close();
      state.user = null;
      state.records = blank();
      state.metrics = null;
      state.ready = false;
      setPage('overview');
      await service.prepare();
      state.ready = true;
      render();
    }
  };

  async function handleError(error) {
    toast(error.message || 'Não foi possível concluir a operação.', true);
    if (!usingDemo && error.code === 'UNAUTHENTICATED') {
      state.user = null;
      state.records = blank();
      state.metrics = null;
      state.ready = false;
      if (dialog.open) dialog.close();
      render();
      try { await service.prepare(); state.ready = true; }
      catch (cause) { state.connectionError = cause.message; }
      render();
    }
  }

  document.addEventListener('click', async event => {
    const target = event.target.closest('[data-action]');
    if (!target || target.disabled) return;
    const action = actions[target.dataset.action];
    if (!action) return;
    const collection = target.dataset.collection;
    try { await action(target, collection, row(collection, target.dataset.id)); }
    catch (error) { await handleError(error); }
  });

  document.addEventListener('input', event => {
    if (event.target.id === 'table-query') { state.query = event.target.value; state.tablePage = 0; refreshTable(); }
    if (event.target.id === 'search-all') searchAll(event.target.value);
  });

  document.addEventListener('change', async event => {
    const target = event.target;
    if (target.id === 'table-status') { state.filter = target.value; state.tablePage = 0; refreshTable(); }
    if (target.id === 'plan-select') { state.planId = target.value; render(); }
    if (target.id === 'cycle') {
      state.cycle = target.value;
      state.metrics = Domain.derive(state.records, null, today(), state.cycle);
      render();
    }
    if (target.id === 'role-select') {
      try {
        if (usingDemo) service.switchPerson(target.value);
        else await service.setRole(target.value);
        dialog.close();
        await sync();
        setPage('overview');
      } catch (error) { await handleError(error); }
    }
    if (target.form?.id === 'record-form') {
      if (target.name === 'processId') {
        if (target.form.elements.type) target.form.elements.type.value = processLabel(target.value);
        renderProcessFields(target.form);
      }
      filterDecisionFields();
    }
  });

  document.addEventListener('submit', async event => {
    const form = event.target;
    if (!['record-form', 'upload-form', 'import-form'].includes(form.id)) return;
    event.preventDefault();
    const submit = event.submitter;
    if (submit) submit.disabled = true;
    const message = form.querySelector('.form-error');
    message.hidden = true;
    const { collection, id } = form.dataset;
    try {
      if (form.id === 'import-form') await importPreview(form);
      else if (form.id === 'record-form') {
        const record = formRecord(form);
        await service.save({ collection, record, expectedVersion: record.version || 0, requestId: form.requestId });
        await sync();
        dialog.close();
        toast('Registro salvo.');
      } else {
        const file = form.elements.file.files[0];
        const contentBase64 = await encodeFile(file);
        await service.upload({ collection, recordId: id, name: file.name, mimeType: file.type, contentBase64, requestId: form.requestId ||= createId() });
        await sync();
        dossier(collection, row(collection, id));
        toast('Evidência anexada.');
      }
    } catch (error) {
      message.textContent = error.message || 'Falha na operação.';
      message.hidden = false;
      if (error.code === 'UNAUTHENTICATED') await handleError(error);
    } finally { if (submit) submit.disabled = false; }
  });

  window.addEventListener('hashchange', () => {
    if (location.hash !== '#main-content') setPage(currentPage());
  });

  async function initialize() {
    state.page = currentPage();
    try {
      service = usingDemo ? new DemoService() : new GoogleService(Config);
      if (usingDemo) await sync();
      else {
        render();
        await service.prepare();
        state.ready = true;
        render();
      }
    } catch (error) {
      state.connectionError = error.message;
      render();
    }
  }

  initialize();
})();
