'use strict';

var PPDomain = (() => {
  const staff = ['secretaria', 'coordenacao'];
  const confirmedRequestStates = ['Decidido', 'Em recurso', 'Em conciliação', 'Encerrado'];
  const terminalRequestStates = ['Encerrado', 'Arquivado'];
  const scopedReviewers = ['conselho', 'avaliador', 'comissao'];
  const orientationsScopes = ['plans', 'tasks', 'productions', 'requests', 'events', 'tasks.write', 'requests.opinion'];
  const parties = {
    students: 'Discentes', faculty: 'Docentes', orientations: 'Coorientações', projects: 'Projetos e parcerias',
    plans: 'Planos de trabalho', tasks: 'Tarefas', productions: 'Produções',
    requests: 'Solicitações', credits: 'Créditos', events: 'Eventos acadêmicos',
    rules: 'Normas e regras', alumni: 'Egressos', impacts: 'Impactos',
    snapshots: 'Instantâneos de avaliação', evidence: 'Evidências', audit: 'Auditoria'
  };

  const definitions = {
    students: [
      ['Em matrícula', 'Regular', 'Trancado', 'Concluinte', 'Titulado', 'Desligado'],
      { name: 'text', registration: 'text', email: 'email', userId: 'text', cohort: 'text', entryDate: 'date', status: 'state', line: 'text', advisorId: 'text', dueDate: 'date', curriculum: 'text', officialRef: 'text', dueDateRef: 'text', creditTarget: 'amount', graduationDate: 'date' },
      ['name', 'registration', 'entryDate']
    ],
    faculty: [
      ['Ativo', 'Inativo', 'Em análise'],
      { name: 'text', email: 'email', userId: 'text', category: 'text', line: 'text', institution: 'text', startDate: 'date', endDate: 'date', status: 'state', officialRef: 'text', lattes: 'text', careerStage: 'text', experienceYears: 'amount' },
      ['name', 'category', 'startDate']
    ],
    orientations: [
      ['Planejada', 'Ativa', 'Encerrada'],
      { studentId: 'text', facultyId: 'text', startDate: 'date', endDate: 'date', status: 'state', scopes: 'list', officialRef: 'text', terminationRef: 'text' },
      ['studentId', 'facultyId', 'startDate']
    ],
    projects: [
      ['Planejado', 'Em andamento', 'Concluído', 'Cancelado'],
      { title: 'text', line: 'text', partner: 'text', startDate: 'date', endDate: 'date', status: 'state', description: 'long', officialRef: 'text', funding: 'text', ownerId: 'text' },
      ['title', 'startDate']
    ],
    plans: [
      ['Rascunho', 'Anuído', 'Submetido', 'Aprovado', 'Em ajustes'],
      { studentId: 'text', title: 'text', description: 'long', status: 'state', approvalRef: 'text', supersedesId: 'text', officialRef: 'text' },
      ['studentId', 'title', 'description']
    ],
    tasks: [
      ['A fazer', 'Em andamento', 'Em revisão', 'Concluída', 'Bloqueada', 'Cancelada'],
      { studentId: 'text', planId: 'text', parentId: 'text', title: 'text', description: 'long', status: 'state', priority: 'text', dueDate: 'date', assignee: 'text', progress: 'percent', validationRef: 'text' },
      ['studentId', 'planId', 'title']
    ],
    productions: [
      ['Em edição', 'Em verificação', 'Confirmada', 'Em revisão'],
      { title: 'text', type: 'text', studentId: 'text', authorIds: 'list', coauthorStudentIds: 'list', identifier: 'text', vehicle: 'text', date: 'date', classification: 'text', classificationSource: 'text', projectId: 'text', description: 'long', status: 'state', officialRef: 'text', verificationRef: 'text', license: 'text', bibliographicKind: 'text' },
      ['title', 'type', 'date']
    ],
    requests: [
      ['Rascunho', 'Protocolado', 'Em instrução', 'Em diligência', 'Apto para pauta', 'Provisório', 'Decidido', 'Em recurso', 'Em conciliação', 'Encerrado', 'Arquivado'],
      { studentId: 'text', title: 'text', type: 'text', processId: 'text', productionId: 'text', description: 'long', status: 'state', opinion: 'long', decision: 'text', decisionRef: 'text', credits: 'amount', effectDueDate: 'date', officialRef: 'text', assignedUserIds: 'list', impededUserIds: 'list', scopeStart: 'date', scopeEnd: 'date', ruleId: 'text', reason: 'long', provisionalRef: 'text', officialAuthority: 'text', relatedRequestId: 'text', evidenceRef: 'text', reconciledDate: 'date' },
      ['title', 'type']
    ],
    credits: [
      ['Pendente', 'Conciliado', 'Estornado', 'Vinculado'],
      { studentId: 'text', requestId: 'text', title: 'text', category: 'text', amount: 'amount', status: 'state', officialRef: 'text', date: 'date', linkedCreditId: 'text' },
      ['studentId', 'title', 'category', 'amount']
    ],
    events: [
      ['Planejado', 'Em instrução', 'Confirmado', 'Cancelado'],
      { studentId: 'text', title: 'text', type: 'text', date: 'date', status: 'state', description: 'long', officialRef: 'text', requestId: 'text', relatedEventId: 'text', endDate: 'date', participantType: 'text', hours: 'amount' },
      ['title', 'type', 'date']
    ],
    rules: [
      ['Minuta', 'Em revisão', 'Vigente', 'Revogada', 'Histórica'],
      { title: 'text', source: 'text', versionLabel: 'text', effectiveFrom: 'date', effectiveUntil: 'date', cohort: 'text', status: 'state', description: 'long', approvalRef: 'text', previousRuleId: 'text', effect: 'text' },
      ['title', 'source', 'versionLabel', 'description']
    ],
    alumni: [
      ['Em verificação', 'Confirmado'],
      { studentId: 'text', organization: 'text', occupation: 'text', date: 'date', description: 'long', status: 'state', officialRef: 'text', visibility: 'text' },
      ['studentId', 'occupation', 'date']
    ],
    impacts: [
      ['Em edição', 'Em verificação', 'Confirmado'],
      { title: 'text', productionId: 'text', projectId: 'text', partner: 'text', metric: 'text', baseline: 'measure', result: 'measure', date: 'date', description: 'long', status: 'state', officialRef: 'text', methodology: 'long' },
      ['title', 'partner', 'metric', 'date']
    ],
    snapshots: [
      ['Rascunho', 'Fechado', 'Enviado'],
      { title: 'text', cycle: 'text', date: 'date', description: 'long', status: 'state', officialRef: 'text', previousSnapshotId: 'text' },
      ['title', 'cycle', 'date']
    ],
    evidence: [
      [], { collection: 'text', recordId: 'text', name: 'text', mimeType: 'text', description: 'long', classification: 'text' }, []
    ],
    audit: [[], {}, []]
  };

  const collections = Object.fromEntries(Object.entries(definitions).map(([key, values]) => {
    const [statuses, fields, required] = values;
    return [key, { label: parties[key], statuses, fields, required }];
  }));

  const processes = [
    ['Seleção regular', 'P2'], ['Ingresso especial, intercâmbio e mobilidade', 'P2'],
    ['Matrícula, ajuste, SOD e cancelamento parcial', 'P1'], ['Plano de estudos e trabalho', 'MVP'],
    ['Orientação, troca e coorientação', 'MVP'], ['Dispensa e aproveitamento de disciplinas', 'P1'],
    ['Produção bibliográfica, técnica e tecnológica', 'MVP'], ['Crédito por produção', 'MVP'],
    ['Estágio de docência e dispensa', 'P1'], ['Seminário de andamento', 'P1'],
    ['Proficiência', 'P1'], ['Qualificação', 'P1'],
    ['Validação da produção para defesa e equivalência', 'P1'], ['Banca e defesa', 'P1'],
    ['Versão final, depósito, homologação e diploma', 'P1'], ['Prorrogação de prazo', 'MVP'],
    ['Trancamento, retorno e cancelamento voluntário', 'P1'], ['Licenças, exercícios domiciliares e abono', 'P1'],
    ['Desligamento e readmissão', 'P1'], ['Migração de regime curricular', 'MVP'],
    ['Credenciamento docente', 'P1'], ['Bolsas e reavaliação', 'P2'],
    ['Auxílio, diárias e prestação de contas', 'P2'], ['Conselho, comissões, referendo e recurso', 'MVP'],
    ['Oferta, currículo, notas e ensino híbrido', 'P2'], ['Colaborador externo e participação em banca', 'P1'],
    ['Acompanhamento de egressos', 'P2'], ['Projetos, parcerias, propriedade intelectual e impacto', 'P2'],
    ['Autoavaliação, planejamento, coleta e fechamento', 'P2'], ['Infraestrutura, acesso a laboratório e declarações', 'P3'],
    ['Revisão normativa e atualização de curso', 'P2'], ['Estágio não curricular e cooperação formativa', 'P3'],
    ['Integridade acadêmica e apuração de plágio', 'P3'], ['Mandatos e eleição de coordenação', 'P2'],
    ['Vínculo de pós-doutoramento', 'P3']
  ].map(([title, priority], index) => ({ id: `PROC-${String(index + 1).padStart(3, '0')}`, title, priority }));

  const field = (key, label, type = 'text', options) => ({
    key, label, type, ...(options ? { options } : {})
  });
  const choice = (key, label, options) => field(key, label, 'select', options);
  const periodFields = () => [field('startDate', 'Início solicitado', 'date'), field('endDate', 'Fim solicitado', 'date')];
  const boardFields = () => [
    field('workTitle', 'Título do trabalho'), field('proposedDate', 'Data proposta', 'date'),
    field('committee', 'Composição proposta e titulação', 'textarea'),
    choice('meetingFormat', 'Formato', ['Presencial', 'Remoto', 'Híbrido'])
  ];

  const processFields = {
    'PROC-001': [
      field('notice', 'Edital e versão'), field('applicationRef', 'Número da inscrição'),
      field('admissionTrack', 'Modalidade de concorrência'),
      choice('selectionStage', 'Etapa', ['Inscrição', 'Homologação', 'Avaliação', 'Classificação', 'Recurso', 'Convocação']),
      field('selectionScore', 'Nota da etapa', 'number')
    ],
    'PROC-002': [
      choice('enrollmentType', 'Modalidade', ['Regime especial', 'Intercâmbio', 'Mobilidade', 'Estágio sanduíche']),
      field('term', 'Período letivo'), field('component', 'Componente solicitado'), field('homeInstitution', 'Instituição de origem')
    ],
    'PROC-003': [
      choice('enrollmentAction', 'Tipo de matrícula ou alteração', ['Primeira matrícula', 'Rematrícula', 'Ajuste', 'SOD', 'Cancelamento parcial']),
      field('term', 'Período letivo'), field('component', 'Código e turma do componente'), field('enrollmentProtocol', 'Protocolo no GURI')
    ],
    'PROC-004': [
      field('planRef', 'Referência da versão do plano'), field('researchTopic', 'Tema ou linha da pesquisa'),
      field('plannedTerm', 'Período previsto para conclusão'), field('plannedComponents', 'Disciplinas e marcos previstos', 'textarea')
    ],
    'PROC-005': [
      choice('advisingAction', 'Alteração de orientação', ['Designação inicial', 'Troca', 'Coorientação', 'Substituição temporária']),
      field('proposedAdvisor', 'Docente proposto'), field('effectiveDate', 'Data de início proposta', 'date'),
      field('acceptanceRef', 'Referência do aceite')
    ],
    'PROC-006': [
      choice('creditRoute', 'Tipo de pedido', ['Dispensa', 'Aproveitamento em regime especial', 'Aproveitamento de outro programa']),
      field('sourceComponent', 'Componente cursado'), field('targetComponent', 'Componente ou rubrica pretendida'),
      field('hours', 'Carga horária cursada', 'number'), field('originInstitution', 'Instituição de origem')
    ],
    'PROC-007': [
      choice('portfolioAction', 'Finalidade', ['Registro', 'Validação', 'Revisão de duplicidade', 'Retificação']),
      field('registrationProtocol', 'Protocolo NIT/INPI, se aplicável'), field('claimScope', 'Vínculo com a pesquisa ou adoção', 'textarea')
    ],
    'PROC-008': [
      field('creditPurpose', 'Finalidade acadêmica'), field('participationShare', 'Percentual de participação informado', 'number'),
      field('creditDistribution', 'Distribuição de participação entre autores', 'textarea')
    ],
    'PROC-009': [
      choice('internshipStage', 'Etapa ou pedido', ['Plano de estágio', 'Relatório final', 'Dispensa']),
      field('teachingComponent', 'Componente ou atividade docente'), field('supervisor', 'Docente responsável'),
      field('hours', 'Carga horária comprovada ou planejada', 'number')
    ],
    'PROC-010': [
      field('edition', 'Edição do seminário'), field('presentationDate', 'Data da participação', 'date'),
      choice('participation', 'Tipo de participação', ['Apresentador', 'Ouvinte']), field('hours', 'Horas certificadas', 'number')
    ],
    'PROC-011': [
      field('language', 'Idioma avaliado'), field('exam', 'Exame ou certificado'), field('issuer', 'Instituição emissora'),
      field('examDate', 'Data do exame', 'date'), field('reportedScore', 'Resultado informado')
    ],
    'PROC-012': boardFields(),
    'PROC-013': [
      choice('productionUse', 'Finalidade acadêmica', ['Verificação de produção para defesa', 'Formato de artigo', 'Equivalência de dissertação']),
      field('attribution', 'Contribuição e vínculo com a pesquisa', 'textarea'),
      field('qualificationUseRef', 'Referência de uso na qualificação, se houver')
    ],
    'PROC-014': [...boardFields(), field('correctionDeadline', 'Prazo registrado para correções', 'date')],
    'PROC-015': [
      choice('completionStage', 'Etapa', ['Versão final', 'Depósito em biblioteca', 'Homologação de título', 'Diploma']),
      field('deliveryDate', 'Data da entrega ou depósito', 'date'), field('repositoryRef', 'Recibo ou referência do repositório'),
      field('embargoEnd', 'Fim do embargo registrado', 'date')
    ],
    'PROC-016': [
      field('requestedDueDate', 'Nova data solicitada', 'date'), field('workSchedule', 'Cronograma até a conclusão', 'textarea'),
      field('contingency', 'Riscos e contingência', 'textarea')
    ],
    'PROC-017': [
      choice('statusAction', 'Tipo de ocorrência', ['Trancamento total', 'Retorno', 'Cancelamento voluntário']),
      ...periodFields(), field('returnPlan', 'Plano de retorno ou providência', 'textarea')
    ],
    'PROC-018': [
      choice('absenceAction', 'Tipo de providência', ['Licença', 'Exercícios domiciliares', 'Abono']),
      ...periodFields(), field('components', 'Componentes curriculares envolvidos')
    ],
    'PROC-019': [
      choice('membershipAction', 'Tipo de procedimento', ['Desligamento', 'Readmissão']),
      field('effectiveDate', 'Data de efeito proposta', 'date'), field('priorMembershipRef', 'Referência do vínculo anterior, se houver'),
      field('noticeDate', 'Data de ciência', 'date')
    ],
    'PROC-020': [
      field('currentRegime', 'Regime de origem'), field('desiredRegime', 'Regime solicitado'),
      field('migrationImpact', 'Impacto no percurso ou nas rubricas', 'textarea'), field('choiceDate', 'Data da opção do discente', 'date')
    ],
    'PROC-021': [
      choice('credentialAction', 'Tipo de credenciamento', ['Credenciamento', 'Recredenciamento', 'Descredenciamento']),
      field('docentName', 'Docente interessado'), field('desiredCategory', 'Categoria analisada'),
      field('period', 'Período de atuação analisado'), field('cvRef', 'Referência do currículo')
    ],
    'PROC-022': [
      choice('awardAction', 'Tipo de procedimento', ['Seleção', 'Manutenção', 'Suspensão', 'Ressarcimento']),
      field('grantCall', 'Fonte ou edital da bolsa'), field('assessmentDate', 'Data da reavaliação', 'date'),
      field('duration', 'Vigência da bolsa')
    ],
    'PROC-023': [
      choice('aidAction', 'Tipo de procedimento', ['Auxílio', 'Diárias', 'Prestação de contas', 'Restituição']),
      field('activity', 'Atividade ou evento'), field('activityDate', 'Data da atividade', 'date'),
      field('requestedValue', 'Valor solicitado (R$)', 'number'), field('fundingSource', 'Fonte de recursos')
    ],
    'PROC-024': [
      choice('governanceAction', 'Tipo de ato', ['Pauta', 'Comissão', 'Referendo', 'Recurso']),
      field('meetingDate', 'Data da sessão', 'date'), field('agendaItem', 'Item da pauta'),
      field('noticeDate', 'Data de ciência', 'date')
    ],
    'PROC-025': [
      choice('teachingAction', 'Área de operação', ['Oferta', 'Currículo', 'Notas', 'Ensino híbrido']),
      field('term', 'Período letivo'), field('component', 'Componente e turma'),
      field('teachingFormat', 'Planejamento da oferta ou das atividades', 'textarea')
    ],
    'PROC-026': [
      choice('externalRole', 'Atuação externa', ['Examinador', 'Coorientador', 'Coautor', 'Colaborador']),
      field('collaboratorName', 'Nome profissional'), field('affiliation', 'Instituição'),
      field('qualification', 'Titulação'), field('appointmentEnd', 'Fim designado da participação', 'date')
    ],
    'PROC-027': [
      field('observationDate', 'Data da observação', 'date'), field('professionalSector', 'Setor de atuação'),
      field('trainingRelation', 'Relação com a formação', 'textarea'),
      field('observationSource', 'Fonte autorizada da observação')
    ],
    'PROC-028': [
      choice('projectAction', 'Objeto', ['Projeto', 'Parceria', 'Propriedade intelectual', 'Transferência', 'Adoção', 'Impacto']),
      field('projectRef', 'Referência do projeto ou parceria'), field('externalParty', 'Organização parceira ou beneficiária'),
      field('instrumentRef', 'Referência do instrumento, registro ou prova')
    ],
    'PROC-029': [
      choice('assessmentAction', 'Etapa', ['Planejamento', 'Autoavaliação', 'Coleta', 'Conferência', 'Fechamento']),
      field('cycle', 'Ciclo ou ano-base'), field('cutoffDate', 'Data de corte', 'date'),
      field('snapshotRef', 'Referência do instantâneo ou relatório')
    ],
    'PROC-030': [
      choice('serviceAction', 'Tipo de solicitação', ['Acesso à infraestrutura', 'Declaração']),
      field('facility', 'Local ou recurso'), ...periodFields(), field('statementScope', 'Conteúdo da declaração', 'textarea')
    ],
    'PROC-031': [
      choice('revisionAction', 'Objeto', ['Norma', 'Currículo', 'Disciplina', 'Proposta de curso']),
      field('draftRef', 'Referência da minuta'), field('instance', 'Instância em tramitação'),
      field('recordedEffectiveDate', 'Data de vigência informada', 'date')
    ],
    'PROC-032': [
      field('organization', 'Organização concedente ou parceira'), field('supervisor', 'Orientador ou supervisor'),
      ...periodFields(), field('internshipPlanRef', 'Referência do plano ou termo')
    ],
    'PROC-033': [
      field('formalizationDate', 'Data da formalização', 'date'), field('commissionRef', 'Referência da comissão'),
      field('noticeDate', 'Data de ciência', 'date')
    ],
    'PROC-034': [
      choice('mandateAction', 'Ato de gestão', ['Eleição', 'Designação', 'Posse', 'Substituição']),
      field('position', 'Função ou representação'), field('designatedPerson', 'Pessoa designada'),
      field('termStart', 'Início do mandato', 'date'), field('termEnd', 'Fim do mandato', 'date')
    ],
    'PROC-035': [
      field('supervisor', 'Docente supervisor'), field('projectRef', 'Referência do projeto'),
      ...periodFields(), field('externalRegistration', 'Referência de cadastro ou registro institucional')
    ]
  };

  function reject(message, code = 'INVALID') {
    const error = new Error(message);
    error.code = code;
    throw error;
  }

  function rows(records, collection) {
    return records[collection] || [];
  }

  function lookup(records, collection, id) {
    return rows(records, collection).find((record) => record.id === id);
  }

  function actorRole(user) {
    return user?.roles?.includes(user.role) ? user.role : '';
  }

  function sameEmail(left, right) {
    return Boolean(left && right && left.toLowerCase() === right.toLowerCase());
  }

  function linkedIdentity(user, record) {
    return Boolean(record && (record.userId ? record.userId === user.id : sameEmail(user.email, record.email)));
  }

  function key(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function today() {
    const now = new Date();
    return new Date(now.getTime() - 3 * 3600000).toISOString().slice(0, 10);
  }

  function isISODate(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  }

  function inWindow(start, end, date = today()) {
    return (!start || start <= date) && (!end || date <= end);
  }

  function isOwner(user, studentId, records) {
    return linkedIdentity(user, lookup(records, 'students', studentId));
  }

  function isAdvisor(user, studentId, records) {
    const student = lookup(records, 'students', studentId);
    const advisor = lookup(records, 'faculty', student?.advisorId);
    return Boolean(advisor && advisor.status === 'Ativo' && inWindow(advisor.startDate, advisor.endDate) && linkedIdentity(user, advisor));
  }

  function ownFaculty(user, facultyId, records) {
    return linkedIdentity(user, lookup(records, 'faculty', facultyId));
  }

  function hasCoorientation(user, studentId, scope, records) {
    const membership = lookup(records, 'students', studentId);
    if (!membership || ['Titulado', 'Desligado'].includes(membership.status)) return false;
    return rows(records, 'orientations').some((item) => item.studentId === studentId && item.status === 'Ativa' &&
      item.officialRef && inWindow(item.startDate, item.endDate) && ownFaculty(user, item.facultyId, records) &&
      item.scopes?.includes(scope));
  }

  function relevantAlumniMembership(user, studentId, records) {
    if (studentId) {
      const membership = lookup(records, 'students', studentId);
      return membership?.status === 'Titulado' && linkedIdentity(user, membership) ? membership.id : '';
    }
    const memberships = rows(records, 'students').filter((record) => record.status === 'Titulado' && linkedIdentity(user, record));
    return memberships.length === 1 ? memberships[0].id : '';
  }

  function privateRequest(record) {
    return ['PROC-018', 'PROC-033'].includes(record.processId) || /licenca|saude|integridade|plagio/.test(key(record.type));
  }

  function present(user, collection, record, records = {}) {
    const role = actorRole(user);
    if (collection === 'students' && role === 'capes') {
      const { email, registration, userId, officialRef, dueDateRef, ...indicators } = record;
      return indicators;
    }
    if (collection === 'faculty' && ['discente', 'orientador'].includes(role) && !ownFaculty(user, record.id, records)) {
      return {
        id: record.id, version: record.version, name: record.name, institution: record.institution,
        category: record.category, status: record.status, line: record.line
      };
    }
    if (collection === 'requests' && ['discente', 'orientador', 'coorientador', ...scopedReviewers].includes(role)) {
      const { assignedUserIds, impededUserIds, ...summary } = record;
      if (role === 'discente') {
        delete summary.opinion;
        delete summary.decisionHistory;
      }
      if (scopedReviewers.includes(role) && assigned(user, record)) {
        summary.assignedUserIds = [user.id];
      }
      return summary;
    }
    return { ...record };
  }

  function assigned(user, record) {
    return record.assignedUserIds?.includes(user.id) && !record.impededUserIds?.includes(user.id) &&
      Boolean(record.scopeEnd) && inWindow(record.scopeStart, record.scopeEnd);
  }

  function canReviewAssignedRequest(user, record) {
    const allowedStages = actorRole(user) === 'comissao'
      ? ['Em instrução', 'Em diligência', 'Apto para pauta', 'Provisório', 'Em recurso', 'Decidido']
      : ['Apto para pauta', 'Provisório', 'Em recurso', 'Decidido'];
    return assigned(user, record) && allowedStages.includes(record.status);
  }

  function canRead(user, collection, record, records = {}) {
    const role = actorRole(user);
    if (!role || !record || !Object.hasOwn(collections, collection)) return false;
    const studentId = collection === 'students' ? record.id : record.studentId;
    const own = isOwner(user, studentId, records);
    const advises = role === 'orientador' && isAdvisor(user, studentId, records);
    if (collection === 'evidence') {
      if (record.collection === 'evidence' || record.collection === 'audit') return false;
      const target = lookup(records, record.collection, record.recordId);
      if (!target || !canRead(user, record.collection, target, records)) return false;
      if (record.classification === 'Restrita') {
        return (role === 'discente' && isOwner(user, record.collection === 'students' ? target.id : target.studentId, records)) ||
          (staff.includes(role) && user.accessSensitive === true);
      }
      return role !== 'capes' || ['productions', 'projects', 'impacts'].includes(record.collection);
    }
    if (collection === 'audit') return ['administrador', 'coordenacao'].includes(role);
    if (role === 'administrador') return false;
    const protectedItem = (collection === 'requests' || collection === 'events') && privateRequest(record);
    if (protectedItem) {
      return (role === 'discente' && own) || (staff.includes(role) && user.accessSensitive === true);
    }
    if (staff.includes(role)) return true;
    if (role === 'egresso') {
      return collection === 'alumni' && record.visibility === 'Titular' &&
        Boolean(relevantAlumniMembership(user, record.studentId, records));
    }
    if (collection === 'orientations') {
      return (role === 'discente' && own) || advises ||
        (role === 'coorientador' && record.status === 'Ativa' && record.officialRef &&
          inWindow(record.startDate, record.endDate) && ownFaculty(user, record.facultyId, records));
    }
    if (collection === 'rules') return ['Vigente', 'Revogada', 'Histórica'].includes(record.status);
    if (scopedReviewers.includes(role)) {
      return collection === 'requests' && canReviewAssignedRequest(user, record);
    }
    if (role === 'capes') {
      if (collection === 'students') return ['Regular', 'Concluinte', 'Titulado', 'Trancado', 'Desligado'].includes(record.status);
      if (collection === 'events') return record.status === 'Confirmado';
      if (collection === 'productions') return record.status === 'Confirmada';
      if (collection === 'alumni' || collection === 'impacts') return record.status === 'Confirmado';
      return ['faculty', 'projects', 'snapshots'].includes(collection);
    }
    if (collection === 'faculty') return (['docente', 'coorientador'].includes(role) && ownFaculty(user, record.id, records)) ||
      (['discente', 'orientador'].includes(role) && (record.status === 'Ativo' || ownFaculty(user, record.id, records)));
    if (collection === 'projects') return ['docente', 'orientador', 'coorientador'].includes(role) &&
      ownFaculty(user, record.ownerId, records);
    if (collection === 'productions') {
      if (role === 'discente') return own || record.coauthorStudentIds?.some((id) => isOwner(user, id, records));
      if (role === 'orientador') return advises || record.authorIds?.some((id) => ownFaculty(user, id, records));
      if (role === 'docente') return record.authorIds?.some((id) => ownFaculty(user, id, records));
    }
    if (collection === 'impacts') {
      const production = lookup(records, 'productions', record.productionId);
      return Boolean(production && canRead(user, 'productions', production, records));
    }
    if (collection === 'snapshots') return false;
    if (collection === 'requests' && advises && record.status === 'Rascunho') return false;
    if (role === 'coorientador') {
      if (collection === 'requests' && record.status === 'Rascunho') return false;
      return hasCoorientation(user, studentId, collection, records);
    }
    if (role === 'docente') return false;
    return role === 'discente' ? own : advises;
  }

  function canWrite(user, collection, record, records = {}) {
    const role = actorRole(user);
    if (!role || !record || ['audit', 'evidence'].includes(collection) || !Object.hasOwn(collections, collection)) return false;
    if ((collection === 'requests' || collection === 'events') && privateRequest(record)) {
      if (!(role === 'discente' && isOwner(user, record.studentId, records)) &&
          !(staff.includes(role) && user.accessSensitive)) return false;
    }
    if (staff.includes(role)) {
      if (collection === 'rules') return role === 'coordenacao';
      if (collection === 'snapshots') return role === 'coordenacao';
      return true;
    }
    if (role === 'capes') return collection === 'snapshots';
    if (scopedReviewers.includes(role)) {
      return collection === 'requests' && record.status !== 'Decidido' && canRead(user, collection, record, records);
    }
    if (role === 'egresso') {
      return collection === 'alumni' && record.visibility !== 'Interna' && record.status !== 'Confirmado' && !record.officialRef &&
        Boolean(relevantAlumniMembership(user, record.studentId, records));
    }
    if (role === 'docente') {
      return collection === 'productions' && Boolean(record.authorIds?.some((id) => ownFaculty(user, id, records)));
    }
    if (role === 'coorientador') {
      if (collection === 'tasks') return hasCoorientation(user, record.studentId, 'tasks.write', records);
      if (collection === 'requests') {
        return canRead(user, collection, record, records) && hasCoorientation(user, record.studentId, 'requests.opinion', records);
      }
      return false;
    }
    if (role === 'discente' && isOwner(user, record.studentId, records)) {
      return ['plans', 'tasks', 'productions', 'requests', 'alumni'].includes(collection);
    }
    if (role === 'orientador') {
      if (['plans', 'tasks', 'requests', 'productions'].includes(collection) &&
          isAdvisor(user, record.studentId, records)) return true;
      if (collection === 'productions') return record.authorIds?.some((id) => ownFaculty(user, id, records));
      if (collection === 'projects') return ownFaculty(user, record.ownerId, records);
    }
    return false;
  }

  function canUpload(user, collection, record, records = {}) {
    if (!record || !canRead(user, collection, record, records)) return false;
    if (collection === 'requests' && terminalRequestStates.includes(record.status)) return false;
    if (collection === 'requests' && actorRole(user) === 'discente') {
      return ['Rascunho', 'Em diligência'].includes(record.status);
    }
    if (collection === 'plans' && record.status === 'Aprovado') return false;
    if (collection === 'snapshots' && record.status !== 'Rascunho') return false;
    return canWrite(user, collection, record, records);
  }

  function normalize(schema, input, previous) {
    const normalized = {};
    if (previous?.id) normalized.id = previous.id;
    for (const [field, type] of Object.entries(schema.fields)) {
      const value = Object.hasOwn(input, field) ? input[field] : previous?.[field];
      if (value === undefined || value === null || value === '') {
        if (type === 'list') normalized[field] = [];
        else if (!['amount', 'percent', 'measure'].includes(type)) normalized[field] = '';
        continue;
      }
      if (type === 'list') {
        if (!Array.isArray(value) || value.length > 100 ||
            value.some((item) => typeof item !== 'string' || !item.trim() || item.trim().length > 160)) {
          reject('Informe uma lista válida de referências.');
        }
        normalized[field] = [...new Set(value.map((item) => item.trim()))];
      } else if (type === 'amount' || type === 'percent' || type === 'measure') {
        if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') {
          reject('Informe um número válido.');
        }
        const number = Number(value);
        if (!Number.isFinite(number) || number < (type === 'measure' ? -10000000 : 0) ||
            number > (type === 'percent' ? 100 : 10000000)) {
          reject('O número informado está fora dos limites do campo.');
        }
        normalized[field] = number;
      } else {
        if (typeof value !== 'string') reject('O registro contém um campo de texto inválido.');
        const clean = value.trim();
        if (clean.length > (type === 'long' ? 12000 : 500)) reject('Um dos campos excede o tamanho permitido.');
        if (type === 'date' && !isISODate(clean)) reject('Informe uma data válida.');
        if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) reject('Informe um endereço de e-mail válido.');
        normalized[field] = type === 'email' ? clean.toLowerCase() : clean;
      }
    }
    if (schema.statuses.length && !normalized.status) normalized.status = schema.statuses[0];
    if (schema.statuses.length && !schema.statuses.includes(normalized.status)) reject('Estado de registro inválido.');
    if (schema.required.some((field) => normalized[field] === '' || normalized[field] === undefined)) reject('Preencha os campos obrigatórios.');
    return normalized;
  }

  function normalizeProcessData(processId, values, previous) {
    if (values === undefined) values = {};
    if (Object.prototype.toString.call(values) !== '[object Object]') reject('Os dados do processo devem ser um objeto de campos.');
    const fields = Object.hasOwn(processFields, processId) ? processFields[processId] : [];
    const allowed = new Set(fields.map((item) => item.key));
    if (Object.keys(values).some((name) => !allowed.has(name))) reject('Há um campo que não pertence ao processo selecionado.');
    const existing = previous?.processId === processId ? previous.processData || {} : {};
    const sanitized = {};
    for (const descriptor of fields) {
      const { key: name, label, type, options } = descriptor;
      const value = Object.hasOwn(values, name) ? values[name] : existing[name];
      if (value === undefined || value === null || value === '') continue;
      if (type === 'number') {
        const number = Number(value);
        if ((typeof value !== 'number' && typeof value !== 'string') || !String(value).trim() ||
            !Number.isFinite(number) || Math.abs(number) > 10000000) {
          reject(`Informe um número válido para ${label.toLowerCase()}.`);
        }
        sanitized[name] = number;
        continue;
      }
      if (typeof value !== 'string') reject(`Informe um texto válido para ${label.toLowerCase()}.`);
      const clean = value.trim();
      if (!clean) continue;
      if (clean.length > (type === 'textarea' ? 4000 : 500)) reject(`O campo ${label.toLowerCase()} excede o limite de tamanho.`);
      if (type === 'date' && !isISODate(clean)) reject(`Informe uma data válida para ${label.toLowerCase()}.`);
      if (type === 'select' && !options.includes(clean)) reject(`Selecione uma opção válida para ${label.toLowerCase()}.`);
      sanitized[name] = clean;
    }
    return sanitized;
  }

  function checkReference(records, collection, id, message) {
    if (id && !lookup(records, collection, id)) reject(message);
  }

  function changed(record, previous, field) {
    const current = record[field];
    const old = previous?.[field];
    if (Array.isArray(current)) return JSON.stringify(current) !== JSON.stringify(old || []);
    if (current && typeof current === 'object') {
      const entries = Object.entries(current);
      return entries.length !== Object.keys(old || {}).length || entries.some(([key, value]) => value !== old?.[key]);
    }
    return (current ?? '') !== (old ?? '');
  }

  const requestTransitions = {
    'Rascunho': ['Protocolado', 'Arquivado'],
    'Protocolado': ['Em instrução', 'Arquivado'],
    'Em instrução': ['Em diligência', 'Apto para pauta', 'Arquivado'],
    'Em diligência': ['Em instrução', 'Arquivado'],
    'Apto para pauta': ['Em diligência', 'Provisório', 'Decidido', 'Arquivado'],
    'Provisório': ['Decidido', 'Em diligência'],
    'Decidido': ['Em recurso', 'Em conciliação', 'Encerrado'],
    'Em recurso': ['Decidido'],
    'Em conciliação': ['Encerrado'],
    'Encerrado': [],
    'Arquivado': []
  };

  function transition(record, previous, edges, initial) {
    if (!previous && !initial.includes(record.status)) reject('Inicie o registro no estado previsto.');
    if (previous && record.status !== previous.status && !edges[previous.status]?.includes(record.status)) {
      reject('A transição solicitada não está disponível para este registro.');
    }
  }

  function creditRequest(record) {
    return record.processId === 'PROC-008' || /credito.*producao|producao.*credito/.test(key(record.type));
  }

  function approved(record) {
    return ['Deferido', 'Parcial'].includes(record?.decision);
  }

  function checkRequest(user, record, previous, records) {
    const role = actorRole(user);
    const procedural = staff.includes(role);
    transition(record, previous, requestTransitions, ['Rascunho', 'Protocolado']);
    if (record.processId && !processes.some((process) => process.id === record.processId)) reject('Selecione um processo do catálogo.');
    if (record.status !== 'Rascunho' && !record.description) reject('Descreva a solicitação.');
    if (record.decision && !['Deferido', 'Parcial', 'Indeferido'].includes(record.decision)) reject('Resultado de decisão inválido.');
    const coreFields = ['studentId', 'processId', 'title', 'type', 'productionId', 'description', 'ruleId', 'relatedRequestId', 'evidenceRef', 'processData'];
    const assignedFields = ['assignedUserIds', 'impededUserIds', 'scopeStart', 'scopeEnd'];
    const decisionFields = ['decision', 'decisionRef', 'credits', 'effectDueDate', 'officialAuthority'];
    const recordChanged = (fields) => fields.some((field) => changed(record, previous, field));
    if (previous && terminalRequestStates.includes(previous.status)) reject('O processo está encerrado. Protocole nova revisão vinculada.');
    if (!procedural && recordChanged(assignedFields)) reject('Atribuições exigem o perfil da Coordenação ou da Secretaria.', 'FORBIDDEN');
    if (record.assignedUserIds.length && (!record.scopeEnd || record.scopeStart && record.scopeStart > record.scopeEnd)) {
      reject('Defina a janela de acesso dos responsáveis pelo processo.');
    }
    if (previous && !['Rascunho', 'Em diligência'].includes(previous.status) && recordChanged(coreFields)) reject('Os dados protocolados estão preservados. Abra uma diligência.');
    if (role === 'discente') {
      if (!isOwner(user, record.studentId, records)) reject('Selecione o seu vínculo discente.', 'FORBIDDEN');
      if (previous && !['Rascunho', 'Em diligência', 'Decidido'].includes(previous.status)) reject('A solicitação está com a equipe responsável.', 'FORBIDDEN');
      if (previous && record.status !== previous.status && !['Protocolado', 'Em instrução', 'Em recurso'].includes(record.status)) reject('A transição exige o perfil responsável.', 'FORBIDDEN');
    }
    if (['orientador', 'coorientador', ...scopedReviewers].includes(role)) {
      const opinionStages = ['Protocolado', 'Em instrução', 'Em diligência', 'Apto para pauta', 'Provisório', 'Em recurso'];
      if (!previous || !opinionStages.includes(previous.status) || record.status !== previous.status ||
          recordChanged(coreFields) || changed(record, previous, 'reason')) {
        reject('Este perfil registra o parecer no processo atribuído.', 'FORBIDDEN');
      }
    }
    if (role === 'discente' && changed(record, previous, 'opinion')) reject('O parecer deve ser registrado pelo perfil responsável.', 'FORBIDDEN');
    if (!procedural && recordChanged([...decisionFields, 'provisionalRef', 'officialRef', 'reconciledDate'])) {
      reject('A decisão e a conciliação dependem do registro institucional.', 'FORBIDDEN');
    }
    const entersDecision = record.status === 'Decidido' && previous?.status !== 'Decidido';
    if (recordChanged(decisionFields) && !entersDecision) reject('Registre o resultado somente na transição para Decidido.');
    if (record.status === 'Provisório' && (!record.provisionalRef && !record.decisionRef)) reject('Indique a referência do ato provisório.');
    if (record.status === 'Em recurso' && previous?.status !== 'Em recurso' && !record.reason) reject('Registre a fundamentação do recurso.');
    if (record.status === 'Arquivado' && !record.reason) reject('Informe a justificativa de arquivamento.');
    if (entersDecision && (!record.decision || !record.decisionRef || !(record.reason || record.opinion))) {
      reject('A decisão exige resultado, referência ao ato formal e fundamentação.');
    }
    if (record.effectDueDate && (!approved(record) || record.processId !== 'PROC-016')) reject('O novo prazo exige prorrogação deferida.');
    if (entersDecision && approved(record) && record.processId === 'PROC-016' && (!record.studentId || !record.effectDueDate)) {
      reject('Informe o vínculo e a data efetiva definida no ato.');
    }
    if (record.credits && (!creditRequest(record) || !approved(record))) reject('Créditos exigem decisão favorável em processo de aproveitamento de produção.');
    if (creditRequest(record) && !['Rascunho', 'Arquivado'].includes(record.status)) {
      const production = lookup(records, 'productions', record.productionId);
      if (!record.studentId || production?.status !== 'Confirmada') reject('Selecione uma produção confirmada e o vínculo discente.');
      if (production.studentId !== record.studentId && !production.coauthorStudentIds?.includes(record.studentId)) {
        reject('O vínculo do discente deve constar na autoria confirmada.');
      }
      if (entersDecision && approved(record) && !(record.credits > 0)) reject('Informe a quantidade deferida no ato.');
      if (entersDecision && approved(record) && rows(records, 'requests').some((other) =>
        other.id !== record.id && other.studentId === record.studentId && other.productionId === record.productionId &&
        creditRequest(other) && approved(other) && confirmedRequestStates.includes(other.status))) {
        reject('Já há uma decisão favorável para esta produção e este vínculo. Registre a revisão no processo original.', 'DUPLICATE');
      }
      if (entersDecision && record.ruleId && ['Minuta', 'Em revisão'].includes(lookup(records, 'rules', record.ruleId)?.status)) {
        reject('O ato decisório precisa referenciar norma confirmada ou registrar a decisão sem aplicar uma minuta.');
      }
      if (record.status === 'Encerrado' && approved(record) && !record.officialRef &&
          lookup(records, 'credits', `credit-${record.id}`)?.status !== 'Conciliado') {
        reject('Concilie o crédito e informe a referência oficial.');
      }
    }
    if (record.officialRef && !confirmedRequestStates.includes(record.status)) reject('Registre a confirmação do efeito após a decisão.');
    if (entersDecision && previous?.status === 'Em recurso' && previous.officialRef &&
        (record.credits !== previous.credits || record.decision !== previous.decision) &&
        record.officialRef === previous.officialRef) {
      reject('A revisão modificou o efeito. Informe novo comprovante ou deixe o efeito pendente de conciliação.');
    }
    if (entersDecision) {
      record.decisionHistory = [...(previous?.decisionHistory || []), {
        outcome: record.decision, act: record.decisionRef, reason: record.reason || record.opinion,
        day: today(), previousVersion: previous?.version || 0, actorId: user.id,
        credits: record.credits ?? null, effectDueDate: record.effectDueDate || '', ruleId: record.ruleId || ''
      }];
    } else if (previous?.decisionHistory) {
      record.decisionHistory = previous.decisionHistory;
    }
  }

  function checkPlan(user, record, previous, records) {
    const advances = {
      'Rascunho': ['Anuído'], 'Anuído': ['Submetido', 'Rascunho'],
      'Submetido': ['Aprovado', 'Em ajustes'], 'Em ajustes': ['Rascunho', 'Anuído'], 'Aprovado': []
    };
    transition(record, previous, advances, ['Rascunho']);
    if (previous?.status === 'Aprovado') reject('O plano aprovado está preservado. Crie uma nova revisão vinculada.');
    if (previous && !['Rascunho', 'Em ajustes'].includes(previous.status) &&
        ['title', 'description', 'studentId', 'supersedesId'].some((field) => changed(record, previous, field))) {
      reject('Revise o conteúdo na etapa de rascunho ou ajustes.');
    }
    const role = actorRole(user);
    if (changed(record, previous, 'status') && record.status === 'Anuído' &&
        !(role === 'orientador' && isAdvisor(user, record.studentId, records))) {
      reject('A anuência exige o orientador vinculado.', 'FORBIDDEN');
    }
    if (['Aprovado', 'Em ajustes'].includes(record.status) && changed(record, previous, 'status') && !staff.includes(role)) {
      reject('A deliberação requer registro institucional.', 'FORBIDDEN');
    }
    const predecessor = lookup(records, 'plans', record.supersedesId);
    if (record.supersedesId && (predecessor?.studentId !== record.studentId || predecessor.status !== 'Aprovado')) {
      reject('Selecione um plano aprovado do mesmo vínculo para esta revisão.');
    }
    const previousApprovals = rows(records, 'plans').filter((plan) =>
      plan.studentId === record.studentId && plan.status === 'Aprovado' && plan.id !== record.id);
    const active = previousApprovals.find((plan) => !previousApprovals.some((other) => other.supersedesId === plan.id));
    if (record.status === 'Aprovado' && (!record.approvalRef || active && active.id !== record.supersedesId)) {
      reject('Informe a referência de aprovação e vincule a revisão ao plano aprovado vigente.');
    }
  }

  function checkTask(user, record, previous, records) {
    const plan = lookup(records, 'plans', record.planId);
    if (!plan || plan.studentId !== record.studentId) reject('Selecione um plano do mesmo vínculo.');
    const visited = new Set(record.id ? [record.id] : []);
    let parentId = record.parentId;
    while (parentId) {
      if (visited.has(parentId)) reject('A hierarquia de subtarefas contém uma referência circular.');
      visited.add(parentId);
      const parent = lookup(records, 'tasks', parentId);
      if (!parent || parent.planId !== record.planId) reject('A tarefa principal deve pertencer ao mesmo plano.');
      parentId = parent.parentId;
    }
    if (record.priority && !['Baixa', 'Média', 'Alta'].includes(record.priority)) reject('Prioridade de tarefa inválida.');
    if (record.status === 'Concluída' && previous?.status !== 'Concluída') {
      if (previous?.status !== 'Em revisão' || !record.validationRef) reject('Envie a entrega para revisão e registre a validação.');
      if (!isAdvisor(user, record.studentId, records) || actorRole(user) !== 'orientador') {
        reject('A conclusão exige validação do orientador responsável.', 'FORBIDDEN');
      }
      record.progress = 100;
    }
  }

  function productionIdentifier(value) {
    return key(value).trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//, '').replace(/^doi:\s*/, '');
  }

  function checkProduction(user, record, previous, records) {
    if (!record.studentId && !record.authorIds.length) reject('Vincule pelo menos um autor do programa.');
    const identifier = productionIdentifier(record.identifier);
    if (identifier && rows(records, 'productions').some((other) =>
      other.id !== record.id && productionIdentifier(other.identifier) === identifier)) {
      reject('Já existe uma produção com esse identificador. Vincule-se ao registro existente.', 'DUPLICATE');
    }
    for (const id of record.authorIds) checkReference(records, 'faculty', id, 'Docente vinculado à autoria não localizado.');
    for (const id of record.coauthorStudentIds) checkReference(records, 'students', id, 'Vínculo discente vinculado à autoria não localizado.');
    const role = actorRole(user);
    if (record.status === 'Confirmada' && previous?.status !== 'Confirmada') {
      if (!staff.includes(role) && !(role === 'orientador' && isAdvisor(user, record.studentId, records))) {
        reject('A verificação exige um orientador vinculado ou responsável institucional.', 'FORBIDDEN');
      }
      if (!record.identifier && !record.officialRef && !record.verificationRef &&
          !rows(records, 'evidence').some((item) => item.collection === 'productions' && item.recordId === record.id)) {
        reject('Inclua um identificador verificável ou uma evidência.');
      }
    }
    if (previous?.status === 'Confirmada' && !staff.includes(role)) {
      reject('Solicite ao responsável institucional uma revisão da produção confirmada.', 'FORBIDDEN');
    }
  }

  function checkCredit(record, previous, records) {
    if (!(record.amount > 0)) reject('Informe uma quantidade positiva de créditos.');
    if (record.status === 'Vinculado' || previous?.status === 'Vinculado' || record.linkedCreditId) {
      reject('O lançamento vinculado é mantido pelo processo de conciliação.');
    }
    if (!previous && record.requestId) reject('Os créditos de processo são gerados pela decisão.');
    if (!previous && record.status !== 'Conciliado') reject('Informe o registro conciliado para importar um crédito oficial.');
    if (previous && ['studentId', 'requestId', 'amount', 'category'].some((field) => changed(record, previous, field))) {
      reject('O lançamento preserva a sua origem e quantidade. Use estorno formal para corrigir.');
    }
    if (record.status === 'Conciliado' && !record.officialRef) reject('Informe a referência do lançamento no sistema oficial.');
    if (record.status === 'Estornado' && (!previous || !record.officialRef || previous.officialRef === record.officialRef)) {
      reject('Informe a referência do ato de estorno.');
    }
    if (record.status === 'Estornado' && previous?.requestId && approved(lookup(records, 'requests', previous.requestId))) {
      reject('Registre primeiro a revisão da decisão que produziu este crédito.');
    }
    if (previous?.status === 'Estornado') reject('O estorno está preservado.');
    if (record.status === 'Conciliado' && rows(records, 'credits').some((other) =>
      other.id !== record.id && other.studentId === record.studentId && other.category === record.category &&
      other.officialRef === record.officialRef && other.status === 'Conciliado')) {
      reject('Esse lançamento oficial já está conciliado.', 'DUPLICATE');
    }
  }

  function checkRule(record, previous, records) {
    if (record.effectiveUntil && (!record.effectiveFrom || record.effectiveUntil < record.effectiveFrom)) {
      reject('O término da vigência deve ser igual ou posterior ao início.');
    }
    if (record.status === 'Vigente' && (!record.approvalRef || !record.effectiveFrom)) reject('Informe o ato de aprovação e a data de vigência.');
    if (previous?.status === 'Vigente' && ['source', 'versionLabel', 'description', 'effectiveFrom', 'cohort', 'approvalRef', 'effect']
      .some((field) => changed(record, previous, field))) reject('Crie uma nova versão para alterar a regra vigente.');
    if (record.status === 'Vigente' && record.effect && rows(records, 'rules').some((rule) =>
      rule.id !== record.id && rule.status === 'Vigente' && rule.effect === record.effect &&
      (!rule.cohort || !record.cohort || rule.cohort === record.cohort) &&
      (!record.effectiveUntil || rule.effectiveFrom <= record.effectiveUntil) &&
      (!rule.effectiveUntil || record.effectiveFrom <= rule.effectiveUntil))) {
      reject('Já existe uma regra vigente sobreposta para a mesma finalidade e coorte.');
    }
  }

  function checkCoorientation(record, previous, records) {
    transition(record, previous, {
      'Planejada': ['Ativa', 'Encerrada'], 'Ativa': ['Encerrada'], 'Encerrada': []
    }, ['Planejada', 'Ativa']);
    if (previous?.status === 'Encerrada') reject('A coorientação encerrada está preservada.');
    if (previous && changed(record, previous, 'facultyId')) reject('Cadastre uma coorientação distinta para outro docente.');
    if (record.scopes.some((scope) => !orientationsScopes.includes(scope))) reject('Escolha escopos previstos para a coorientação.');
    for (const [write, read] of [['tasks.write', 'tasks'], ['requests.opinion', 'requests']]) {
      if (record.scopes.includes(write) && !record.scopes.includes(read)) reject('A atuação exige o escopo correspondente de leitura.');
    }
    if (record.status === 'Ativa') {
      if (!record.officialRef || !record.scopes.length) reject('A coorientação ativa exige referência formal e escopo explícito.');
      if (rows(records, 'orientations').some((item) => item.id !== record.id && item.status === 'Ativa' &&
          item.studentId === record.studentId && item.facultyId === record.facultyId &&
          (!item.endDate || record.startDate <= item.endDate) && (!record.endDate || item.startDate <= record.endDate))) {
        reject('O docente já tem uma coorientação ativa sobreposta para esse vínculo.', 'DUPLICATE');
      }
    }
    if (record.status === 'Encerrada' && (!record.endDate || !record.terminationRef)) {
      reject('Informe a data e a referência de encerramento.');
    }
    if (previous?.status === 'Ativa' && ['startDate', 'officialRef', 'scopes'].some((name) => changed(record, previous, name))) {
      reject('Encerre a coorientação e registre um novo vínculo para alterar sua origem ou escopo.');
    }
  }

  function validate({ user, collection, record: input, previous, records = {} }) {
    if (!input || typeof input !== 'object' || Array.isArray(input) || !Object.hasOwn(collections, collection)) reject('Registro ou coleção inválidos.');
    let fields = collection === 'productions' && Object.hasOwn(input, 'studentIds') && !Object.hasOwn(input, 'coauthorStudentIds')
      ? { ...input, coauthorStudentIds: input.studentIds } : input;
    if (collection === 'alumni' && actorRole(user) === 'egresso' && !input.studentId && !previous?.studentId) {
      fields = { ...input, studentId: relevantAlumniMembership(user, '', records) };
    }
    const record = normalize(collections[collection], fields, previous);
    if (!canWrite(user, collection, previous || record, records) || !canWrite(user, collection, record, records)) {
      reject('Este registro não está disponível no escopo do perfil ativo.', 'FORBIDDEN');
    }
    if (previous?.studentId && record.studentId !== previous.studentId) reject('O vínculo discente do registro não pode ser alterado.');
    for (const [field, target] of [
      ['studentId', 'students'], ['advisorId', 'faculty'], ['facultyId', 'faculty'], ['projectId', 'projects'],
      ['productionId', 'productions'], ['ruleId', 'rules'], ['requestId', 'requests'],
      ['previousRuleId', 'rules'], ['relatedRequestId', 'requests'], ['previousSnapshotId', 'snapshots']
    ]) checkReference(records, target, record[field], 'Uma das referências informadas não está disponível.');
    for (const [start, end] of [['startDate', 'endDate'], ['entryDate', 'dueDate']]) {
      if (record[start] && record[end] && record[end] < record[start]) reject('A data de término precede a data inicial.');
    }
    if (collection === 'students') {
      if (rows(records, 'students').some((other) => other.id !== record.id && other.registration === record.registration)) reject('A matrícula informada já consta na base.', 'DUPLICATE');
      if (previous && ['Trancado', 'Desligado', 'Titulado'].includes(record.status) &&
          changed(record, previous, 'status') && (!record.officialRef || !changed(record, previous, 'officialRef'))) {
        reject('Informe a nova referência oficial antes de alterar a situação acadêmica.');
      }
      if (previous && changed(record, previous, 'advisorId') && (!record.officialRef || !changed(record, previous, 'officialRef'))) {
        reject('Informe a referência do ato de alteração da orientação.');
      }
    }
    if (collection === 'faculty' && previous && ['category', 'status'].some((field) => changed(record, previous, field)) &&
        (!record.officialRef || !changed(record, previous, 'officialRef'))) reject('Informe o ato que alterou o credenciamento.');
    if (collection === 'orientations') checkCoorientation(record, previous, records);
    if (collection === 'requests') {
      record.processData = normalizeProcessData(record.processId, fields.processData, previous);
      checkRequest(user, record, previous, records);
    }
    if (collection === 'plans') checkPlan(user, record, previous, records);
    if (collection === 'tasks') checkTask(user, record, previous, records);
    if (collection === 'productions') checkProduction(user, record, previous, records);
    if (collection === 'credits') checkCredit(record, previous, records);
    if (collection === 'rules') checkRule(record, previous, records);
    if (collection === 'events' && record.status === 'Confirmado' && !record.officialRef) reject('O evento confirmado exige referência comprobatória.');
    if (collection === 'alumni') {
      if (lookup(records, 'students', record.studentId)?.status !== 'Titulado') reject('O acompanhamento exige vínculo titulado.');
      if (record.status === 'Confirmado' && !staff.includes(actorRole(user))) reject('A confirmação exige a equipe responsável.', 'FORBIDDEN');
      if (record.visibility && !['Titular', 'Interna'].includes(record.visibility)) reject('Escolha a visibilidade da observação.');
      if (actorRole(user) === 'egresso') record.visibility = 'Titular';
    }
    if (collection === 'impacts' && !record.productionId && !record.projectId) reject('Vincule o impacto a uma produção ou a um projeto.');
    if (collection === 'impacts' && record.status === 'Confirmado' && (!record.officialRef || record.result === undefined)) reject('Comprove a fonte e o resultado do impacto.');
    if (collection === 'snapshots') {
      transition(record, previous, { 'Rascunho': ['Fechado'], 'Fechado': ['Enviado'], 'Enviado': [] }, ['Rascunho']);
      if (previous?.status !== 'Rascunho' && previous && ['title', 'cycle', 'date', 'description', 'previousSnapshotId']
        .some((field) => changed(record, previous, field))) reject('O fechamento está preservado. Crie um instantâneo de retificação.');
      if (record.status === 'Enviado' && !record.officialRef) reject('Informe o recibo ou evidência da captura oficial.');
      if (record.status === 'Fechado' && previous?.status === 'Rascunho') {
        const report = derive(records, user, record.date, record.cycle).capes;
        record.summary = JSON.stringify(report);
      } else {
        record.summary = previous?.status === 'Rascunho' ? '' : previous?.summary || '';
      }
    }
    return record;
  }

  function effects({ collection, record, previous, records = {} }) {
    if (collection !== 'requests' || !confirmedRequestStates.includes(record.status)) return [];
    const changes = [];
    const id = `credit-${record.id}`;
    const current = lookup(records, 'credits', id);
    if (creditRequest(record) && approved(record)) {
      const revised = previous?.status === 'Em recurso' && record.status === 'Decidido' &&
        (record.credits !== previous.credits || record.decision !== previous.decision);
      const officialRef = record.officialRef || (!revised && current?.status === 'Conciliado' ? current.officialRef : '');
      if (!current || current.amount !== record.credits || current.status === 'Estornado' || current.officialRef !== officialRef) {
        const matchedImport = officialRef && rows(records, 'credits').find((item) =>
          item.id !== id && item.studentId === record.studentId && item.category === 'Produção' &&
          item.status === 'Conciliado' && item.officialRef === officialRef);
        if (matchedImport) {
          if (matchedImport.requestId || matchedImport.amount !== record.credits) {
            reject('O comprovante coincide com outro lançamento. Revise as referências e a quantidade antes de conciliar.', 'CONFLICT');
          }
          changes.push({ collection: 'credits', record: { ...matchedImport, linkedCreditId: id, status: 'Vinculado' } });
        }
        changes.push({ collection: 'credits', record: {
          id, studentId: record.studentId, requestId: record.id, title: record.title, category: 'Produção',
          amount: record.credits, status: officialRef ? 'Conciliado' : 'Pendente', officialRef, date: current?.date || today()
        } });
      }
    } else if (creditRequest(record) && current && current.status !== 'Estornado' && record.decision === 'Indeferido') {
      changes.push({ collection: 'credits', record: { ...current, status: 'Estornado', officialRef: record.decisionRef } });
    }
    if (record.processId === 'PROC-016' && approved(record) && record.effectDueDate && changed(record, previous, 'effectDueDate')) {
      const student = lookup(records, 'students', record.studentId);
      if (student && student.dueDate !== record.effectDueDate) {
        changes.push({ collection: 'students', record: { ...student, dueDate: record.effectDueDate, dueDateRef: record.decisionRef } });
      }
    }
    return changes;
  }

  function dateInterval(left, right) {
    if (!isISODate(left) || !isISODate(right)) return null;
    return Math.round((Date.parse(right) - Date.parse(left)) / 86400000);
  }

  function isTechnicalProduction(production) {
    return /tecnic|tecnolog|software|patente|produto|metodo|processo|dados/.test(key(production.type));
  }

  function permanent(faculty) {
    return /permanente/.test(key(faculty.category));
  }

  function assessment(records, date, period) {
    const digits = String(period || '2025–2028').match(/20\d{2}/g) || ['2025', '2028'];
    const start = Number(digits[0]);
    const end = Number(digits[1] || digits[0]);
    const cycle = `${start}–${end}`;
    const inPeriod = (value) => Boolean(value && value >= `${start}-01-01` && value <= `${end}-12-31` && value <= date);
    const faculty = rows(records, 'faculty').filter(permanent);
    const selected = rows(records, 'productions').filter((item) => item.status === 'Confirmada' && inPeriod(item.date));
    const distinct = [];
    const seen = new Set();
    for (const item of selected) {
      const id = productionIdentifier(item.identifier) || item.id;
      if (!seen.has(id)) distinct.push(item);
      seen.add(id);
    }
    const production = {
      bibliographic: distinct.filter((item) => !isTechnicalProduction(item)).length,
      technical: distinct.filter(isTechnicalProduction).length
    };
    const denominators = [];
    for (let year = start; year <= end && year - start < 20; year += 1) {
      const cutoff = `${year}-12-31`;
      if (cutoff > date) break;
      const staffAtCutoff = faculty.filter((item) => item.startDate && inWindow(item.startDate, item.endDate, cutoff) &&
        !(item.status === 'Inativo' && !item.endDate));
      const weightedStaff = staffAtCutoff.filter((item) => !['ppj', 'pps'].includes(key(item.careerStage)));
      const individual = (item) => item.userId || item.email || item.id;
      denominators.push({ year, permanent: new Set(staffAtCutoff.map(individual)).size, weighted: new Set(weightedStaff.map(individual)).size });
    }
    const comparable = denominators.length === end - start + 1 && denominators.every((item) => item.permanent > 0);
    const n = comparable ? denominators.reduce((sum, item) => sum + item.permanent, 0) / denominators.length : null;
    const nWeighted = comparable ? denominators.reduce((sum, item) => sum + item.weighted, 0) / denominators.length : null;
    const targets = { bibliographic: n === null ? null : 4 * n, technical: n === null ? null : Math.max(10, n / 4) };
    const students = rows(records, 'students');
    const activeFaculty = faculty.filter((item) => item.status === 'Ativo' && inWindow(item.startDate, item.endDate, date));
    const graduateAuthors = new Set();
    for (const item of distinct) {
      for (const id of [item.studentId, ...(item.coauthorStudentIds || [])]) {
        const student = lookup(records, 'students', id);
        if (!student || !student.entryDate || student.entryDate > item.date) continue;
        const publicationYear = Number(item.date.slice(0, 4));
        const graduationYear = Number(student.graduationDate?.slice(0, 4));
        if (student.status === 'Titulado' && !graduationYear) continue;
        if (!graduationYear || student.graduationDate > item.date || publicationYear - graduationYear <= 5) graduateAuthors.add(id);
      }
    }
    const indicators = [
      { id: 'CAPES-001', label: 'Estrutura curricular e infraestrutura', value: null, source: 'Exige evidências institucionais e Anexo 1' },
      { id: 'CAPES-002', label: 'Docentes permanentes ativos', value: activeFaculty.length, source: 'Vínculos docentes na data de corte' },
      { id: 'CAPES-003', label: 'Autoavaliação e evolução', value: null, source: 'Exige validação do comitê e comparação documentada' },
      { id: 'CAPES-004', label: 'Planejamento e equidade', value: null, source: 'Exige plano, metas e evidências de execução' },
      { id: 'CAPES-005', label: 'Titulações no ciclo', value: students.filter((item) => inPeriod(item.graduationDate)).length, source: 'Datas de titulação registradas' },
      { id: 'CAPES-006', label: 'Egressos com atuação confirmada', value: new Set(rows(records, 'alumni').filter((item) => item.status === 'Confirmado' && inPeriod(item.date)).map((item) => item.studentId)).size, source: 'Acompanhamentos com confirmação' },
      { id: 'CAPES-007', label: 'Discentes e egressos vinculados a produções', value: graduateAuthors.size, source: 'Quantidade para conferência, com janela de até cinco anos para egressos' },
      { id: 'CAPES-008', label: 'Produções bibliográficas e técnicas', value: production.bibliographic + production.technical, source: 'Portfólio confirmado. Destaques e ponderação dependem de curadoria' },
      { id: 'CAPES-009', label: 'Projetos com parceria', value: rows(records, 'projects').filter((item) => item.partner && inPeriod(item.startDate)).length, source: 'Cadastro, sujeito à comprovação de inserção' },
      { id: 'CAPES-010', label: 'Inovação e transferência comprovada', value: null, source: 'Exige verificação de instrumento, adoção e alcance' },
      { id: 'CAPES-011', label: 'Impactos registrados e confirmados', value: rows(records, 'impacts').filter((item) => item.status === 'Confirmado' && inPeriod(item.date)).length, source: 'Curadoria dos casos aplicáveis no Anexo 6' },
      { id: 'CAPES-012', label: 'Instantâneos do ciclo encerrados', value: rows(records, 'snapshots').filter((item) => ['Fechado', 'Enviado'].includes(item.status) && inPeriod(item.date)).length, source: 'Registros locais de conferência' },
      { id: 'CAPES-013', label: 'Licenças docentes declaradas', value: null, source: 'Ocorrências institucionais restritas do Anexo 8' }
    ];
    return {
      cycle, n, nWeighted, targets, production, indicators, denominators,
      date, productionIds: distinct.map((item) => item.id),
      methodology: 'Projeção de conferência. N usa o cadastro de permanentes ao fechamento de cada ano completo, quando a série está disponível. Valide cobertura, critérios e arredondamentos antes do uso oficial.'
    };
  }

  function derive(records = {}, user, dateInput, cycle) {
    const date = isISODate(dateInput) ? dateInput : today();
    const scope = user ? Object.fromEntries(Object.keys(collections).map((collection) => [
      collection, rows(records, collection).filter((record) => canRead(user, collection, record, records))
    ])) : records;
    const students = rows(scope, 'students');
    const faculty = rows(scope, 'faculty');
    const activeFaculty = faculty.filter((item) => item.status === 'Ativo' && inWindow(item.startDate, item.endDate, date));
    const activeStudents = students.filter((item) => ['Regular', 'Concluinte'].includes(item.status));
    const credits = rows(scope, 'credits');
    const tasks = rows(scope, 'tasks');
    const events = rows(scope, 'events');
    const requirements = ['Proficiência', 'Qualificação', 'Seminário de andamento', 'Estágio de docência', 'Defesa', 'Depósito', 'Homologação'];
    const dossiers = students.map((student) => {
      const ownCredits = credits.filter((item) => item.studentId === student.id);
      const officialCredits = ownCredits.filter((item) => item.status === 'Conciliado').reduce((sum, item) => sum + Number(item.amount || 0), 0);
      const pendingCredits = ownCredits.filter((item) => item.status === 'Pendente').reduce((sum, item) => sum + Number(item.amount || 0), 0);
      const ownTasks = tasks.filter((item) => item.studentId === student.id && item.status !== 'Cancelada');
      const ownEvents = events.filter((item) => item.studentId === student.id && item.status === 'Confirmado');
      const daysRemaining = dateInterval(date, student.dueDate);
      const inProgress = ['Regular', 'Concluinte'].includes(student.status);
      const risk = inProgress && daysRemaining !== null && daysRemaining <= 30;
      return {
        studentId: student.id, officialCredits, pendingCredits, daysRemaining, risk,
        state: !inProgress ? student.status : daysRemaining === null ? 'Prazo indeterminado' : daysRemaining < 0 ? 'Prazo ultrapassado' : risk ? 'Prazo próximo' : 'Em acompanhamento',
        daysEnrolled: dateInterval(student.entryDate, date),
        creditTarget: student.creditTarget ?? null,
        taskTotal: ownTasks.length, taskCompleted: ownTasks.filter((item) => item.status === 'Concluída').length,
        requirements: requirements.map((label) => {
          const event = ownEvents.find((item) => key(item.type) === key(label) && item.date <= date &&
            !(key(label).includes('seminario') && key(item.participantType) !== 'apresentador'));
          return { label, status: event ? 'Confirmado' : 'Sem lançamento', reference: event?.officialRef || '' };
        })
      };
    });
    const requestList = rows(scope, 'requests');
    const productions = rows(scope, 'productions');
    return {
      counts: {
        students: students.length, regularStudents: activeStudents.length, faculty: faculty.length,
        activeFaculty: activeFaculty.length, productions: productions.length,
        confirmedProductions: productions.filter((item) => item.status === 'Confirmada').length,
        requests: requestList.length,
        openRequests: requestList.filter((item) => !['Rascunho', ...terminalRequestStates].includes(item.status)).length,
        pendingCredits: credits.filter((item) => item.status === 'Pendente').reduce((sum, item) => sum + Number(item.amount || 0), 0),
        confirmedCredits: credits.filter((item) => item.status === 'Conciliado').reduce((sum, item) => sum + Number(item.amount || 0), 0),
        plans: rows(scope, 'plans').length, tasks: tasks.length, events: events.length, risks: dossiers.filter((item) => item.risk).length
      },
      dossiers,
      workload: activeFaculty.map((item) => ({
        facultyId: item.id, name: item.name, students: activeStudents.filter((student) => student.advisorId === item.id).length,
        productions: productions.filter((production) => production.status === 'Confirmada' && production.authorIds?.includes(item.id)).length
      })),
      capes: assessment(scope, date, cycle),
      alerts: dossiers.filter((item) => item.risk || item.state === 'Prazo indeterminado').map((item) => ({
        studentId: item.studentId, label: item.state, daysRemaining: item.daysRemaining
      }))
    };
  }

  return { collections, processes, processFields, requestTransitions, orientationsScopes, validate, canRead, canWrite, canUpload, present, effects, derive };
})();

if (typeof window !== 'undefined') window.PPDomain = PPDomain;
if (typeof module !== 'undefined' && module.exports) module.exports = PPDomain;
