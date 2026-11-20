(function () {
  'use strict';

  const storageKey = 'ppges-demo-v1';
  const categories = ['students', 'faculty', 'orientations', 'projects', 'plans', 'tasks', 'productions', 'requests', 'credits', 'events', 'rules', 'alumni', 'impacts', 'snapshots', 'evidence', 'audit'];
  const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  const createId = () => crypto.randomUUID();
  const failure = (code, message) => Object.assign(new Error(message), { code });
  const blank = () => Object.fromEntries(categories.map(key => [key, []]));

  class Bridge {
    constructor(url) {
      if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) {
        throw new Error('Configure uma URL /exec válida para o Apps Script.');
      }
      this.channel = Array.from(crypto.getRandomValues(new Uint8Array(24)), value => value.toString(16).padStart(2, '0')).join('');
      this.pending = new Map();
      this.session = '';
      this.frame = document.createElement('iframe');
      this.frame.title = 'Conexão com o serviço acadêmico';
      this.frame.hidden = true;
      this.frame.referrerPolicy = 'strict-origin';
      this.ready = new Promise((resolve, reject) => {
        this.resolveReady = resolve;
        this.connectTimer = setTimeout(() => reject(new Error('O serviço acadêmico não respondeu. Confira a implantação e tente novamente.')), 25000);
      });
      this.listener = event => this.receive(event);
      window.addEventListener('message', this.listener);
      this.frame.src = url + '?channel=' + this.channel;
      document.body.append(this.frame);
    }

    hasFrame(source) {
      try {
        for (let level = 0; source && level < 5; level++) {
          if (source === this.frame.contentWindow) return true;
          if (source === source.parent) return false;
          source = source.parent;
        }
      } catch {}
      return false;
    }

    receive(event) {
      const packet = event.data;
      if (!packet || packet.channel !== this.channel || !/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/i.test(event.origin)) return;
      if (packet.type === 'ppges:ready' && !this.target && this.hasFrame(event.source)) {
        this.target = event.source;
        this.origin = event.origin;
        clearTimeout(this.connectTimer);
        this.resolveReady();
        return;
      }
      if (event.source !== this.target || event.origin !== this.origin || packet.type !== 'ppges:response') return;
      const pending = this.pending.get(packet.id);
      if (!pending) return;
      clearTimeout(pending.timer);
      this.pending.delete(packet.id);
      if (packet.result?.ok) pending.resolve(packet.result.data);
      else pending.reject(failure(packet.result?.error?.code, packet.result?.error?.message || 'A operação foi recusada.'));
    }

    async call(operation, payload = {}) {
      await this.ready;
      const id = createId();
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          this.pending.delete(id);
          reject(failure('TIMEOUT', 'O serviço ainda não confirmou a operação. Atualize a tela antes de tentar novamente.'));
        }, 90000);
        this.pending.set(id, { resolve, reject, timer });
        this.target.postMessage({ type: 'ppges:request', channel: this.channel, id, operation, payload, session: this.session }, this.origin);
      });
    }
  }

  function loadGoogle() {
    if (window.google?.accounts?.oauth2) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onload = () => window.google?.accounts?.oauth2 ? resolve() : reject(new Error('Google Identity Services indisponível.'));
      script.onerror = () => reject(new Error('Não foi possível carregar o login Google.'));
      document.head.append(script);
    });
  }

  class GoogleService {
    constructor(config) {
      this.config = config;
      this.bridge = new Bridge(config.appsScriptUrl);
    }

    async prepare() {
      const [, response] = await Promise.all([loadGoogle(), this.bridge.call('auth.begin', { channel: this.bridge.channel })]);
      this.challenge = response.challenge;
    }

    login() {
      if (!this.challenge) return Promise.reject(new Error('A autenticação ainda está sendo preparada.'));
      const challenge = this.challenge;
      this.challenge = '';
      return new Promise((resolve, reject) => {
        window.google.accounts.oauth2.initCodeClient({
          client_id: this.config.oauthClientId,
          scope: 'openid email profile',
          ux_mode: 'popup',
          hd: this.config.workspaceDomain || undefined,
          error_callback: () => reject(new Error('O login Google foi interrompido.')),
          callback: async result => {
            try {
              if (!result.code) throw new Error('O Google não autorizou o login.');
              const data = await this.bridge.call('auth.complete', { code: result.code, challenge, channel: this.bridge.channel });
              this.bridge.session = data.session;
              resolve(data.user);
            } catch (error) { reject(error); }
          }
        }).requestCode();
      });
    }

    async logout() {
      try { await this.bridge.call('auth.logout'); }
      finally { this.bridge.session = ''; }
    }

    setRole(role) { return this.bridge.call('auth.role', { role }); }
    state() { return this.bridge.call('state.get'); }
    history(collection, recordId, beforeVersion) {
      return this.bridge.call('record.history', beforeVersion ? { collection, recordId, beforeVersion } : { collection, recordId });
    }
    save(payload) { return this.bridge.call('record.save', payload); }
    upload(payload) { return this.bridge.call('evidence.upload', payload); }
    open(evidenceId) { return this.bridge.call('evidence.open', { evidenceId }); }
  }

  class DemoService {
    constructor() {
      this.demo = true;
      this.resetUser();
      this.files = new Map();
      this.operations = new Map();
      this.versions = new Map();
      this.records = window.PPGES_DEMO.seed();
      try {
        const stored = JSON.parse(sessionStorage.getItem(storageKey));
        if (stored) {
          for (const key of categories) {
            if (Array.isArray(stored[key])) this.records[key] = stored[key];
          }
        }
      } catch {}
    }

    resetUser() { this.user = { ...window.PPGES_DEMO.people.coordenacao }; }

    persist() {
      try { sessionStorage.setItem(storageKey, JSON.stringify(this.records)); }
      catch {}
    }

    switchPerson(role) {
      const person = window.PPGES_DEMO.people[role];
      if (!person) throw new Error('Perfil de demonstração inválido.');
      this.user = { ...person };
      return this.user;
    }

    async state() {
      const records = blank();
      for (const key of categories) {
        records[key] = (this.records[key] || []).filter(record => window.PPDomain.canRead(this.user, key, record, this.records))
        .map(record => window.PPDomain.present(this.user, key, record, this.records));
      }
      return { user: this.user, records: structuredClone(records) };
    }

    async save({ collection, record, requestId, expectedVersion }) {
      if (this.operations.has(requestId)) return this.operations.get(requestId);
      if (!categories.includes(collection) || ['evidence', 'audit'].includes(collection)) throw failure('INVALID', 'Coleção indisponível para edição.');
      const previous = this.records[collection].find(row => row.id === record.id);
      if (!window.PPDomain.canWrite(this.user, collection, previous || record, this.records)) throw failure('FORBIDDEN', 'O perfil atual não pode alterar este registro.');
      if ((previous?.version || 0) !== (expectedVersion || 0)) throw failure('CONFLICT', 'O registro foi alterado. Atualize antes de editar novamente.');
      const clean = window.PPDomain.validate({ user: this.user, collection, record, previous, records: this.records });
      const stamp = new Date().toISOString();
      const saved = { ...clean, id: previous?.id || createId(), version: (previous?.version || 0) + 1, createdAt: previous?.createdAt || stamp, updatedAt: stamp };
      const effects = window.PPDomain.effects?.({ user: this.user, collection, record: saved, previous, records: this.records }) || [];
      if (previous) {
        const key = collection + ':' + saved.id;
        this.versions.set(key, [previous, ...(this.versions.get(key) || [])]);
      }
      this.upsert(collection, saved);
      for (const effect of effects) {
        const existing = this.records[effect.collection].find(row => row.id === effect.record.id);
        this.upsert(effect.collection, { ...effect.record, version: (existing?.version || 0) + 1, createdAt: existing?.createdAt || stamp, updatedAt: stamp });
      }
      this.audit(collection, saved, previous ? 'Atualização' : 'Criação');
      this.persist();
      const result = { record: saved };
      this.operations.set(requestId, result);
      return result;
    }

    upsert(collection, record) {
      const index = this.records[collection].findIndex(row => row.id === record.id);
      if (index < 0) this.records[collection].push(record);
      else this.records[collection][index] = record;
    }

    audit(collection, record, operation) {
      const stamp = new Date().toISOString();
      this.records.audit.unshift({ id: createId(), createdAt: stamp, updatedAt: stamp, date: stamp, version: 1, collection, recordId: record.id, title: record.title || record.name || record.id, operation, actor: this.user.name, actorId: this.user.id, role: this.user.role });
    }

    async upload(payload) {
      if (this.operations.has(payload.requestId)) return this.operations.get(payload.requestId);
      const owner = this.records[payload.collection]?.find(record => record.id === payload.recordId);
      if (!owner || !window.PPDomain.canUpload(this.user, payload.collection, owner, this.records)) throw failure('FORBIDDEN', 'Sem permissão para anexar ao registro.');
      const stamp = new Date().toISOString();
      const evidence = { id: createId(), collection: payload.collection, recordId: owner.id, name: payload.name, mimeType: payload.mimeType, version: 1, createdAt: stamp, updatedAt: stamp };
      this.records.evidence.push(evidence);
      this.files.set(evidence.id, { ...evidence, contentBase64: payload.contentBase64 });
      this.audit('evidence', evidence, 'Anexo');
      this.persist();
      this.operations.set(payload.requestId, evidence);
      return evidence;
    }

    async open(id) {
      const evidence = this.records.evidence.find(record => record.id === id);
      if (!evidence || !window.PPDomain.canRead(this.user, 'evidence', evidence, this.records)) throw failure('FORBIDDEN', 'Sem acesso à evidência.');
      if (!this.files.has(id)) throw new Error('Arquivos de demonstração ficam disponíveis apenas enquanto esta página estiver aberta.');
      return this.files.get(id);
    }

    async history(collection, recordId, beforeVersion) {
      const records = (this.versions.get(collection + ':' + recordId) || []).filter(record => !beforeVersion || record.version < beforeVersion);
      return { records, nextVersion: null };
    }

    reset() {
      sessionStorage.removeItem(storageKey);
      this.records = window.PPGES_DEMO.seed();
      this.files.clear();
      this.operations.clear();
      this.versions.clear();
      this.resetUser();
    }
  }

  function encodeFile(file) {
    if (!file || !['application/pdf', 'image/png', 'image/jpeg'].includes(file.type)) throw new Error('Selecione um arquivo PDF, PNG ou JPEG.');
    if (file.size === 0 || file.size > 5 * 1024 * 1024) throw new Error('Selecione um arquivo de até 5 MB que não esteja vazio.');
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.onerror = () => reject(new Error('Falha ao ler o arquivo.'));
      reader.readAsDataURL(file);
    });
  }

  window.PPService = { GoogleService, DemoService, encodeFile, createId, today, blank };
})();
