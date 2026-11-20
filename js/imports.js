(function () {
  'use strict';

  const formats = {
    students: {
      headers: ['matricula', 'nome', 'ingresso', 'situacao', 'comprovante', 'coorte', 'email', 'regime', 'linha'],
      mandatory: ['matricula', 'nome', 'ingresso', 'situacao', 'comprovante']
    },
    credits: {
      headers: ['matricula', 'descricao', 'rubrica', 'creditos', 'data', 'comprovante'],
      mandatory: ['matricula', 'descricao', 'rubrica', 'creditos', 'data', 'comprovante']
    }
  };

  function parse(csv) {
    const text = csv.replace(/^\ufeff/, '');
    const first = text.split(/\r?\n/, 1)[0];
    const delimiter = first.includes(';') ? ';' : ',';
    const table = [];
    let cells = [];
    let value = '';
    let quoted = false;
    let quoteClosed = false;
    for (let i = 0; i <= text.length; i++) {
      const char = text[i] ?? '\n';
      if (quoted) {
        if (char === '"' && text[i + 1] === '"') { value += '"'; i++; }
        else if (char === '"') { quoted = false; quoteClosed = true; }
        else value += char;
      } else if (char === delimiter || char === '\n' || char === '\r') {
        cells.push(value.trim());
        value = '';
        quoteClosed = false;
        if (char !== delimiter) {
          if (cells.some(Boolean)) table.push(cells);
          cells = [];
          if (char === '\r' && text[i + 1] === '\n') i++;
        }
      } else if (char === '"' && !value && !quoteClosed) quoted = true;
      else {
        if (quoteClosed || char === '"') throw new Error('CSV com aspas inválidas.');
        value += char;
      }
    }
    if (quoted) throw new Error('CSV com aspas não fechadas.');
    return table;
  }

  function stage(collection, csv, records, user) {
    const format = formats[collection];
    const [headers = [], ...lines] = parse(csv);
    if (!format || !headers.length || new Set(headers).size !== headers.length ||
        headers.some(header => !format.headers.includes(header)) || !format.mandatory.every(header => headers.includes(header))) {
      throw new Error('Cabeçalhos divergentes. Baixe o modelo e preserve os nomes das colunas.');
    }
    if (!lines.length || lines.length > 100) throw new Error('O arquivo deve conter de 1 a 100 linhas de dados.');
    const staged = { ...records, [collection]: [...records[collection]] };
    const seen = new Set();
    return lines.map((cells, index) => {
      const line = index + 2;
      const data = Object.fromEntries(headers.map((header, column) => [header, cells[column] || '']));
      if (cells.length !== headers.length || format.mandatory.some(header => !data[header])) {
        return { line, error: 'Verifique as colunas e os valores obrigatórios.' };
      }
      const student = staged.students.find(item => item.registration === data.matricula);
      const key = collection === 'students' ? data.matricula : JSON.stringify([data.matricula, data.rubrica, data.comprovante]);
      if (seen.has(key)) return { line, error: 'Chave repetida no arquivo.' };
      seen.add(key);
      let previous;
      let record;
      let label;
      if (collection === 'students') {
        label = data.nome;
        previous = student;
        record = { ...student, registration: data.matricula, name: data.nome, entryDate: data.ingresso, status: data.situacao, officialRef: data.comprovante };
        for (const [csvKey, field] of [['coorte', 'cohort'], ['email', 'email'], ['regime', 'curriculum'], ['linha', 'line']]) {
          if (data[csvKey]) record[field] = data[csvKey];
        }
      } else {
        label = data.descricao;
        if (!student) return { line, label, error: 'Matrícula ainda não cadastrada.' };
        previous = staged.credits.find(item => item.studentId === student.id && item.category === data.rubrica && item.officialRef === data.comprovante);
        record = {
          studentId: student.id, title: data.descricao, category: data.rubrica, amount: Number(data.creditos.replace(',', '.')),
          status: 'Conciliado', officialRef: data.comprovante, date: data.data
        };
        if (previous) {
          if (previous.amount === record.amount && previous.status !== 'Estornado' && previous.date === record.date) return { line, label, skipped: true };
          return { line, label, error: 'O comprovante já consta com outro valor, data ou estado. Solicite conferência.' };
        }
      }

      if (previous && Object.keys(record).every(field => record[field] === previous[field])) return { line, label, skipped: true };
      try {
        window.PPDomain.validate({ user, collection, record, previous, records: staged });
        staged[collection].push(record);
        return { line, label, record, expectedVersion: previous?.version || 0, requestId: window.PPService.createId() };
      } catch (error) {
        return { line, label, error: error.message };
      }
    });
  }

  window.PPImports = { formats, stage };
})();
