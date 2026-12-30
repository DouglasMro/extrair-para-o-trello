const Motor = (() => {
  const { leitor: L, pedido_texto: T, motor_email: E, formulario: F, pedido_pdf: D, previa: V } = MOTOR_DADOS;

  const ESP = '\\t-\\r\\x1c-\\x20\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000';
  const PAL = '\\p{L}\\p{N}_';
  function converter(p, f) {
    let s = '', classe = false;
    p = p.replace(/\(\?i:([^()]*)\)/g, (_, x) => '(?:' + x.replace(/\\.|[a-z]/g, c => c.length > 1 ? c : `[${c}${c.toUpperCase()}]`) + ')');
    for (let i = 0; i < p.length; i++) {
      const c = p[i];
      if (c === '\\') {
        const n = p[++i];
        if (n === 'w') s += classe ? PAL : `[${PAL}]`;
        else if (n === 's') s += classe ? ESP : `[${ESP}]`;
        else if (n === 'S') s += `[^${ESP}]`;
        else if (n === 'b') s += `(?:(?<=[${PAL}])(?![${PAL}])|(?<![${PAL}])(?=[${PAL}]))`;
        else if (/[a-zA-Z0-9]/.test(n) || '^$\\.*+?()[]{}|/'.includes(n) || (classe && n === '-')) s += '\\' + n;
        else s += n;
      } else if (classe) {
        if (c === ']') classe = false;
        s += c;
      } else if (c === '[') {
        classe = true; s += c;
        if (p[i + 1] === '^') s += p[++i];
      } else if (c === '.') s += f.includes('s') ? '[\\s\\S]' : '[^\\n]';
      else if (c === '$') s += f.includes('m') ? '(?![^\\n])' : '(?=\\n?(?![\\s\\S]))';
      else if (c === '^') s += f.includes('m') ? '(?<![^\\n])' : '^';
      else if (c === '(' && p.startsWith('(?P<', i)) { s += '(?<'; i += 3; }
      else s += c;
    }
    return s;
  }
  const prontas = new Map();
  function rx(p, modo = '', f = '') {
    if (typeof p === 'object') { f = p.f; p = p.p; }
    const chave = modo + '|' + f + '|' + p;
    let r = prontas.get(chave);
    if (!r) {
      let c = converter(p, f);
      if (modo) c = `^(?:${c})` + (modo === 'tudo' ? '(?![\\s\\S])' : '');
      r = new RegExp(c, 'dgu' + (f.includes('i') ? 'i' : ''));
      prontas.set(chave, r);
    }
    r.lastIndex = 0;
    return r;
  }
  const busca = (p, s, f, de = 0) => { const r = rx(p, '', f); r.lastIndex = de; return r.exec(s); };
  const casa = (p, s, f) => rx(p, 'inicio', f).exec(s);
  const inteiro = (p, s, f) => rx(p, 'tudo', f).exec(s);
  const todas = (p, s, f) => [...s.matchAll(rx(p, '', f))];
  const troca = (p, novo, s, f) => s.replace(rx(p, '', f), () => novo);
  const corta = (p, s, f) => s.split(rx(p, '', f));
  const ini = (m, g) => (typeof g === 'string' ? m.indices.groups[g] : m.indices[g || 0])[0];
  const fim = (m, g) => (typeof g === 'string' ? m.indices.groups[g] : m.indices[g || 0])[1];
  const escapa = s => s.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&');

  const RE_ESP = new RegExp(`[${ESP}]+`, 'u'), RE_PONTAS = new RegExp(`^[${ESP}]+|[${ESP}]+$`, 'gu');
  const RE_FIM = new RegExp(`[${ESP}]+$`, 'u'), RE_INICIO = new RegExp(`^[${ESP}]+`, 'u');
  const palavrasDe = s => s.split(RE_ESP).filter(Boolean);
  const junta = s => palavrasDe(s || '').join(' ');
  const apara = (s, chars) => {
    if (!chars) return s.replace(RE_PONTAS, '');
    let a = 0, b = s.length;
    while (a < b && chars.includes(s[a])) a++;
    while (b > a && chars.includes(s[b - 1])) b--;
    return s.slice(a, b);
  };
  const aparaFim = (s, chars) => {
    if (!chars) return s.replace(RE_FIM, '');
    let b = s.length;
    while (b && chars.includes(s[b - 1])) b--;
    return s.slice(0, b);
  };
  const linhasDe = s => { const l = (s || '').split(/\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/); if (l[l.length - 1] === '') l.pop(); return l; };
  const semMarca = t => (t || '').normalize('NFD').replace(/\p{Mn}/gu, '');
  const sem_acento = t => semMarca(t).toLowerCase();
  const chaveDe = t => junta(sem_acento(t));
  const unicos = l => [...new Set(l)];
  const vale = v => Array.isArray(v) ? v.length > 0 : !!v;
  const tem = o => !!o && Object.keys(o).length > 0;
  const com = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const cheios = (...l) => l.filter(Boolean);

  const p2 = n => String(n).padStart(2, '0');
  function dia(a, m, d) {
    if (a < 1 || a > 9999 || m < 1 || m > 12 || d < 1) return null;
    const x = new Date(0); x.setUTCFullYear(a, m - 1, d);
    return x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? `${String(a).padStart(4, '0')}-${p2(m)}-${p2(d)}` : null;
  }
  const maisDias = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const SP = -180;
  const localDe = m => new Date(m.ms + m.fuso * 60000).toISOString();
  const diaDe = (m, fuso = m.fuso) => localDe({ ms: m.ms, fuso }).slice(0, 10);
  const ddmm = d => d.slice(8, 10) + '/' + d.slice(5, 7);
  const ddmmaaaa = d => ddmm(d) + '/' + d.slice(0, 4);
  const iso = m => localDe(m).slice(0, 19) + (m.us ? '.' + String(m.us).padStart(6, '0') : '')
    + (m.fuso < 0 ? '-' : '+') + p2(Math.floor(Math.abs(m.fuso) / 60)) + ':' + p2(Math.abs(m.fuso) % 60);
  function momento(texto) {
    const m = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d)(?::(\d\d)(?:[.,](\d{1,6})\d*)?)?)?(Z|[+-]\d\d:?\d\d)?$/.exec(String(texto || ''));
    if (!m || !dia(+m[1], +m[2], +m[3]) || +(m[4] || 0) > 23 || +(m[5] || 0) > 59 || +(m[6] || 0) > 59) return null;
    let fuso = SP;
    if (m[8]) fuso = m[8] === 'Z' ? 0 : (m[8][0] === '-' ? -1 : 1) * (+m[8].slice(1, 3) * 60 + +m[8].slice(-2));
    return { ms: Date.parse(`${m[1]}-${m[2]}-${m[3]}T${m[4] || '00'}:${m[5] || '00'}:${m[6] || '00'}Z`) - fuso * 60000, fuso,
             us: +(m[7] || '0').padEnd(6, '0') };
  }

  function semelhanca(a, b) {
    const onde = new Map();
    b.forEach((c, j) => onde.has(c) ? onde.get(c).push(j) : onde.set(c, [j]));
    if (b.length >= 200) for (const [c, l] of onde) if (l.length > Math.floor(b.length / 100) + 1) onde.delete(c);
    let iguais = 0;
    const fila = [[0, a.length, 0, b.length]];
    while (fila.length) {
      const [a0, a1, b0, b1] = fila.pop();
      let bi = a0, bj = b0, k = 0, antes = new Map();
      for (let i = a0; i < a1; i++) {
        const agora = new Map();
        for (const j of onde.get(a[i]) || []) {
          if (j < b0) continue;
          if (j >= b1) break;
          const n = (antes.get(j - 1) || 0) + 1;
          agora.set(j, n);
          if (n > k) { bi = i - n + 1; bj = j - n + 1; k = n; }
        }
        antes = agora;
      }
      while (bi > a0 && bj > b0 && a[bi - 1] === b[bj - 1]) { bi--; bj--; k++; }
      while (bi + k < a1 && bj + k < b1 && a[bi + k] === b[bj + k]) k++;
      if (!k) continue;
      iguais += k;
      fila.push([a0, bi, b0, bj], [bi + k, a1, bj + k, b1]);
    }
    return a.length + b.length ? 2 * iguais / (a.length + b.length) : 1;
  }
  function parecido(palavra, opcoes, minimo) {
    const b = [...palavra];
    let melhor = null, nota = 0;
    for (const o of opcoes) {
      const a = [...o];
      if (a.length + b.length && 2 * Math.min(a.length, b.length) / (a.length + b.length) < minimo) continue;
      const n = semelhanca(a, b);
      if (n >= minimo && (melhor === null || n > nota || (n === nota && o > melhor))) { melhor = o; nota = n; }
    }
    return melhor;
  }

  const tiposDe = (lista, t) => { const a = lista.find(([p]) => busca(p, t)); return a ? a[1] : ''; };
  const tipo_de = texto => tiposDe(L.TIPOS, sem_acento(texto));
  const siglaDe = k => com(L.SIGLAS, k) ? L.SIGLAS[k] : '';
  const nomesDasSiglas = Object.values(L.SIGLAS);

  function sigla_com_sublinhado(texto) {
    const m = casa('\\s*([A-Za-z0-9]{2,6})_(.+)$', texto || '');
    if (!m || !siglaDe(m[1].toLowerCase())) return null;
    return [siglaDe(m[1].toLowerCase()), m[2].split('_').map(p => apara(p)).filter(Boolean).join(' - ')];
  }
  function produto_da_sigla(texto) {
    const t = apara(texto || '');
    if (siglaDe(t.toLowerCase())) return siglaDe(t.toLowerCase());
    if (!inteiro(L.SIGLA, t) || inteiro('mg\\d', t, 'i')) return '';
    return t.toUpperCase();
  }
  function bonito(texto) {
    let t = junta(texto);
    for (const [p, novo] of Object.entries(L.ABREVIACOES)) t = troca(p, novo, t, 'i');
    return t.split(' ').map((p, i) => {
      const baixo = p.toLowerCase();
      if (i && L.MINUSCULAS.includes(baixo)) return baixo;
      if ((inteiro('(?=.*[\\d/])[A-Za-z\\d/]{1,6}', p) && /[A-Za-z]/.test(p)) || (i && /^\p{L}$/u.test(p)) || ['mg', 'vuc', 'oc'].includes(baixo)) return p.toUpperCase();
      return p.slice(0, 1).toUpperCase() + p.slice(1).toLowerCase();
    }).join(' ');
  }
  function _partes_fora_de_parenteses(linha) {
    const partes = [];
    let atual = '', fundo = 0;
    for (const ch of linha || '') {
      fundo += (ch === '(') - (ch === ')');
      if ((ch === '-' || ch === '–') && fundo <= 0) { partes.push(atual); atual = ''; } else atual += ch;
    }
    partes.push(atual);
    return partes.filter(p => apara(p)).map(junta);
  }
  function desmontar_linha(linha, novelas) {
    const HORA = '^\\d{1,2}h\\d{0,2}\\s*-\\s*', conhecidas = new Map();
    novelas.forEach((n, i) => {
      const k = junta(troca(HORA, '', sem_acento(n)));
      if (k && !k.includes(' - ') && k.split(' ').length <= 5 && !conhecidas.has(k)) conhecidas.set(k, [i, apara(troca(HORA, '', n))]);
    });
    const partes = _partes_fora_de_parenteses(linha);
    if (partes.length < 2) return null;
    const r = { conteudo: '', cenario: '', observacao: '', gravacao: '', sgpc: '' }, candidatos = [], resto = [];
    partes.forEach((p, j) => {
      const k = chaveDe(p);
      if (casa(L.GRAVACAO, k)) r.gravacao = 'Estúdios';
      else if (casa(L.SGPC, k)) r.sgpc = casa(L.SGPC, k)[1];
      else if (p.startsWith('(') && p.endsWith(')')) r.observacao = (r.observacao ? r.observacao + ' · ' : '') + apara(p.slice(1, -1));
      else if (siglaDe(k)) { candidatos.push([-1, j, siglaDe(k)]); resto.push([j, p]); }
      else {
        const perto = conhecidas.has(k) ? k : parecido(k, conhecidas.keys(), 0.88);
        if (perto) candidatos.push([conhecidas.get(perto)[0], j, conhecidas.get(perto)[1]]);
        resto.push([j, p]);
      }
    });
    if (!candidatos.length) return null;
    const [, novela, nome] = candidatos.sort((a, b) => a[0] - b[0] || a[1] - b[1])[0];
    r.conteudo = nome;
    r.cenario = bonito(resto.filter(([j]) => j !== novela).map(([, p]) => p).join(' - '));
    return r;
  }
  function sigla_no_assunto(assunto) {
    const partes = _partes_fora_de_parenteses(assunto);
    const achou = partes.map(p => siglaDe(apara(sem_acento(p)))).find(Boolean);
    if (!achou) return null;
    const r = { conteudo: achou, cenario: '', gravacao: '' }, resto = [];
    for (const p of partes) {
      const k = chaveDe(p);
      if (siglaDe(k)) continue;
      if (casa(L.GRAVACAO, k)) r.gravacao = 'Estúdios';
      else if (!(casa(L.SGPC, k) || casa(L.GENERICO_ASSUNTO, k) || busca('\\bpecas?\\b', k) || tipo_de(p) || local_de_entrega(p))) resto.push(p);
    }
    r.cenario = bonito(resto.join(' - '));
    return r;
  }
  function _depois_do_tipo(parte) {
    const palavras = palavrasDe(parte), baixas = palavrasDe(sem_acento(parte));
    let ate = 0;
    for (const [p] of L.TIPOS) for (let i = 0; i < baixas.length; i++) {
      const m = casa(p, baixas.slice(i).join(' '));
      if (m) ate = Math.max(ate, i + palavrasDe(m[0]).length);
    }
    let sobra = ate ? palavras.slice(ate) : [];
    while (sobra.length && [...L.MINUSCULAS, 'pecas', 'peca', 'itens'].includes(sem_acento(sobra[0]))) sobra = sobra.slice(1);
    const texto = sobra.join(' ');
    return !sobra.length || sobra.length > 4 || tipo_de(texto) || !/[A-Za-z]{2}/.test(texto) || inteiro('[\\d:h ]+', texto, 'i') ? '' : texto;
  }
  function parece_pessoa(token) {
    const t = sem_acento(token), palavras = palavrasDe(t);
    return palavras.length >= 2 && palavras.length <= 4 && !busca(L.LUGAR, t) && !tipo_de(t) && palavras.every(p => /^[a-z]+$/.test(p));
  }
  function ler_titulo(titulo, conhecidos = []) {
    const r = { conteudo: '', cenario: '', tipo: '', solicitante: '' };
    let t = apara(titulo || '');
    const m = casa('\\s*ID\\s*[:\\-]?\\s*(\\d{1,7})(\\.\\d{1,3})?\\s*-?\\s*', t, 'i');
    if (m) t = t.slice(m[0].length);
    const partes = corta('\\s+[-–]\\s*|\\s*[-–]\\s+', t).map(p => apara(p)).filter(Boolean);
    const novelas = unicos([...conhecidos, ...nomesDasSiglas].map(sem_acento));
    const e_pessoa = p => parece_pessoa(p) && !parecido(sem_acento(p), novelas, 0.82);
    let restantes = [], de_email = false;
    const cauda = [];
    for (const p of partes) {
      const tipo = tipo_de(p);
      if (casa('(solicita|pedido|requisi|demanda)', sem_acento(p))) {
        r.tipo = r.tipo || tipo;
        de_email = true;
        const sobra = _depois_do_tipo(p);
        if (sobra) restantes.push(sobra);
        continue;
      }
      if (tipo && !r.tipo && palavrasDe(sem_acento(p)).length <= 4) { r.tipo = tipo; continue; }
      (r.tipo && restantes.length && !de_email ? cauda : restantes).push(p);
    }
    const pessoa = cauda.find(e_pessoa);
    if (pessoa) r.solicitante = bonito(pessoa); else restantes = restantes.concat(cauda);
    const pessoas = r.solicitante || de_email ? [] : restantes.filter(e_pessoa);
    if (pessoas.length) {
      const ultima = pessoas[pessoas.length - 1];
      r.solicitante = bonito(ultima);
      restantes.splice(restantes.indexOf(ultima), 1);
    }
    if (restantes.length) {
      let conteudo = restantes.shift();
      const conhecido = parecido(sem_acento(conteudo), conhecidos.map(sem_acento), 0.82);
      if (conhecido !== null) conteudo = conhecidos.find(c => sem_acento(c) === conhecido);
      r.conteudo = bonito(conteudo);
    }
    if (restantes.length) r.cenario = bonito(restantes.join(' - '));
    return r;
  }
  function local_de_entrega(junto) {
    const caso = semMarca(junto), t = caso.toLowerCase();
    const ORIGEM = '\\b(?:estao|esta|ficam|fica|encontram|encontra|saem|sai|vem|vindas?|vindos?)\\s*(?:(?:n[oa]s?|em|d[oa]s?)\\s+)?$';
    const serve = m => {
      if (busca(ORIGEM, t.slice(Math.max(0, m.index - 15), m.index))) return false;
      for (let g = 1; g < m.length; g++) {
        const c = m[g] && m[g].length === 1 ? caso[ini(m, g)] : '';
        if (c && 'aeo'.includes(m[g]) && c === c.toLowerCase()) return false;
      }
      return true;
    };
    const achados = [];
    for (const [p, nome] of L.LOCAIS) {
      const m = todas(p, t).find(serve);
      if (!m) continue;
      const valor = nome.replace('{0}', () => (m[1] || '').toUpperCase());
      if (!achados.includes(valor) && !achados.some(a => a.startsWith(valor + ' '))) achados.push(valor);
    }
    return achados.slice(0, 2).join('/');
  }

  function dataCurta(texto, ref) {
    const p = texto.split('/').map(Number);
    let ano = p.length === 3 ? p[2] : +(ref || diaDe({ ms: Date.now(), fuso: SP })).slice(0, 4);
    if (ano < 100) ano += 2000;
    const d = dia(ano, p[1], p[0]);
    return d && p.length === 2 && ref && d < maisDias(ref, -60) ? dia(ano + 1, p[1], p[0]) : d;
  }
  function _quebrar(itens, juntar_e = true) {
    const saida = [], maximo = juntar_e ? 5 : 8;
    for (const parte of corta(juntar_e ? '\\s*,\\s*|\\s+e\\s+' : '\\s*,\\s*', apara(itens))) {
      let palavras = palavrasDe(parte), qtd = null;
      if (palavras.length && /^\d{1,3}$/.test(palavras[0])) { qtd = +palavras[0]; palavras = palavras.slice(1); }
      else if (palavras.length && com(T.NUMEROS, sem_acento(palavras[0]))) { qtd = T.NUMEROS[sem_acento(palavras[0])]; palavras = palavras.slice(1); }
      while (palavras.length && ['de', 'da', 'do', 'das', 'dos', 'o', 'a', 'os', 'as'].includes(sem_acento(palavras[0]))) palavras = palavras.slice(1);
      const nome = apara(palavras.join(' '), ' -–'), chave = sem_acento(nome);
      if (!nome || palavras.length > maximo || T.GENERICO.includes(chave) || T.GENERICO.includes(palavrasDe(chave)[0]) || inteiro(T.CODIGO_DE_CONTEUDO, nome)) continue;
      saida.push([qtd, nome]);
    }
    return saida;
  }
  function juntador() {
    const achados = [], vistos = new Set();
    return { achados, por(qtd, nome) {
      const k = aparaFim(sem_acento(nome), 's');
      if (!vistos.has(k)) { vistos.add(k); achados.push({ nome: nome.toUpperCase(), qtd }); }
    } };
  }
  function itens_do_texto(texto) {
    const j = juntador();
    texto = texto || '';
    for (const m of todas(T.ITEM_DITO, texto)) for (const [qtd, nome] of _quebrar(m.groups.itens, false))
      j.por(qtd === null && ['um', 'uma', 'o', 'a'].includes(sem_acento(m.groups.art)) ? 1 : qtd, nome);
    for (const m of todas(T.ITEM, texto)) {
      const artigo = palavrasDe(sem_acento(texto.slice(m.index, ini(m, 'itens')))).pop();
      for (const [qtd, nome] of _quebrar(m.groups.itens)) j.por(qtd === null && ['da', 'do', 'um', 'uma'].includes(artigo) ? 1 : qtd, nome);
    }
    return j.achados;
  }
  function origem_do_texto(texto) {
    for (const p of [T.ORIGEM_EXISTENTES, T.ORIGEM]) for (const m of todas(p, texto || '')) {
      const o = apara(m.groups.o, ' -–'), n = palavrasDe(o).length;
      if (n >= 1 && n <= 8 && !T.GENERICO.includes(sem_acento(o))) return bonito(o);
    }
    return '';
  }
  function onde_esta(texto) {
    for (const m of todas(T.ONDE_ESTA, texto || '')) {
      const o = apara(m.groups.o, ' -–'), n = palavrasDe(o).length;
      if (n >= 1 && n <= 6 && !T.GENERICO.includes(sem_acento(o))) return [m.groups.prep.toUpperCase(), bonito(o)];
    }
    return ['', ''];
  }
  function entregar_para(texto) {
    for (const m of todas(T.ENTREGAR_PARA, texto || '')) {
      const p = apara(m.groups.p);
      if (casa(T.NAO_E_PESSOA, sem_acento(p)) || (!m.groups.arroba && !/^\p{Lu}/u.test(p))) continue;
      return bonito(p);
    }
    return '';
  }
  function peca_citada(texto) {
    for (const m of todas(T.PECA_CITADA, texto || '')) {
      const nome = apara(m.groups.nome);
      if (nome.length >= 3 && !T.GENERICO.includes(sem_acento(nome))) return { nome, qtd: 1, de: apara(m.groups.de || '') };
    }
    return null;
  }
  function destino_do_texto(texto) {
    for (const frase of (texto || '').split(/\n+/)) {
      if (!itens_do_texto(frase).length) continue;
      const achou = busca(T.ITEM, frase);
      if (!achou) continue;
      const m = busca(T.DESTINO, frase, '', fim(achou, 'itens')), n = m ? palavrasDe(m.groups.d).length : 0;
      if (n >= 1 && n <= 5) return bonito(apara(m.groups.d, ' -–'));
    }
    return '';
  }
  function datas_com_rotulo(texto, ref) {
    const r = {};
    for (const m of todas(T.ROTULO_DATA, texto || '')) {
      const d = dataCurta(m.groups.d, ref);
      if (!d) continue;
      const qual = T.VOLTA.some(v => sem_acento(m.groups.o).startsWith(v)) ? 'volta' : 'entrega';
      if (!r[qual]) { r[qual] = d; r[qual + '_texto'] = apara(texto.slice(m.index).split('\n')[0]); }
    }
    return r;
  }
  function prazo_do_texto(texto, ref) {
    let melhor = null;
    for (const trecho of corta(T.TRECHO, texto || '')) {
      const t = apara(sem_acento(trecho));
      if (!t || busca(T.NAO_E_PRAZO, t)) continue;
      const peso = (T.PESOS.find(([, p]) => busca(p, t)) || [0])[0];
      if (!peso) continue;
      for (const m of todas(T.DATA_SOLTA, t)) {
        if (busca('\\bgrava\\w*', t.slice(0, m.index))) continue;
        const g = m.groups, d = dataCurta(g.mes ? `${g.d2}/${T.MESES[g.mes]}` : cheios(g.d, g.m, g.a).join('/'), ref);
        if (!d || (ref && d < ref)) continue;
        if (!melhor || peso > melhor[0] || (peso === melhor[0] && d < melhor[1])) melhor = [peso, d, junta(trecho)];
      }
    }
    return melhor ? [melhor[1], melhor[2]] : [null, ''];
  }
  function campos_com_rotulo(texto) {
    const r = {};
    for (const linha of linhasDe(texto)) {
      const m = casa(T.ROTULO_LINHA, sem_acento(linha));
      if (!m) continue;
      const valor = apara(linha.slice(ini(m, 'v'), fim(m, 'v')), ' .;'), campo = T.CAMPO_DO_ROTULO[m.groups.r] || 'local';
      if (valor && valor.length <= 120 && !(campo in r)) r[campo] = valor;
    }
    return r;
  }
  function pecas_com_rotulo(texto) {
    const j = juntador();
    for (const linha of linhasDe(texto)) {
      const m = casa(T.PECA_LINHA, sem_acento(linha));
      if (m) for (const [qtd, nome] of _quebrar(apara(linha.slice(ini(m, 'v'), fim(m, 'v')), ' .;'))) j.por(qtd, nome);
    }
    return j.achados;
  }
  function separar_assunto(assunto) {
    let acao = '', codigo = '';
    const resto = [];
    for (const p of corta('\\s+[-–]\\s+', assunto || '').map(x => apara(x)).filter(Boolean)) {
      const m = inteiro(T.CODIGO, p);
      if (m) codigo = m[1];
      else if (!acao && tipo_de(p) && busca(T.ITEM, p) && itens_do_texto(p).length) acao = p;
      else resto.push(p);
    }
    return acao ? { acao, codigo, resto } : null;
  }
  function entender(assunto, corpo, ref) {
    const sep = separar_assunto(assunto), acao = sep ? sep.acao : '';
    let itens = pecas_com_rotulo(corpo);
    if (!itens.length) itens = itens_do_texto(corpo);
    if (!itens.length) itens = itens_do_texto(acao);
    const m = busca(T.CODIGO, corpo || '');
    return { itens, destino: destino_do_texto(corpo) || destino_do_texto(acao), origem: origem_do_texto(corpo), onde_esta: onde_esta(corpo),
             entregar_para: entregar_para(corpo), codigo: (m ? m[1] : '') || (sep ? sep.codigo : ''), datas: datas_com_rotulo(corpo, ref),
             rotulos: campos_com_rotulo(corpo), assunto: sep };
  }

  const entidades = new Map();
  const semEntidade = s => s.replace(/&(?:#\d+|#[xX][\da-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);?/g, e => {
    if (!entidades.has(e)) { const x = document.createElement('textarea'); x.innerHTML = e; entidades.set(e, x.value); }
    return entidades.get(e);
  });
  function linhasDaTabela(html) {
    const linhas = [];
    let celula = null;
    const MARCA = /<!--[\s\S]*?-->|<[!?][^>]*>|<(\/?)([a-zA-Z][^\s\/>]*)(?:"[^"]*"|'[^']*'|[^>"'])*>|<(\/?)([a-zA-Z][^\s\/>]*)[^>]*>/g;
    let ate = 0;
    const dados = t => { if (celula !== null && t) celula += semEntidade(t); };
    for (const m of html.matchAll(MARCA)) {
      dados(html.slice(ate, m.index));
      ate = m.index + m[0].length;
      const tag = (m[2] || m[4] || '').toLowerCase(), fecha = m[1] || m[3];
      if (!tag) continue;
      if (!fecha) {
        if (tag === 'tr') linhas.push([]);
        else if (tag === 'td' || tag === 'th') celula = '';
        else if (tag === 'br' && celula !== null) celula += ' ';
      }
      if ((fecha || m[0].endsWith('/>')) && (tag === 'td' || tag === 'th') && celula !== null) {
        if (!linhas.length) linhas.push([]);
        linhas[linhas.length - 1].push(junta(celula));
        celula = null;
      }
    }
    return linhas.filter(l => l.some(Boolean));
  }
  const temTabela = html => !!html && html.toLowerCase().includes('<t');
  function colunasDe(baixas, colunas) {
    const idx = {};
    baixas.forEach((c, k) => { const a = colunas.find(([ch, nome]) => c.startsWith(ch) && !(nome in idx)); if (a) idx[a[1]] = k; });
    return idx;
  }
  const pega = (linha, idx, f = x => x) => Object.fromEntries(Object.entries(idx).map(([nome, k]) => [nome, k < linha.length ? f(linha[k]) : '']));
  function _tabelas_do_formulario(linhas) {
    const tabelas = [];
    linhas.forEach((l, i) => {
      const baixas = l.map(sem_acento);
      if (!baixas.some(c => c.startsWith('peca')) || !baixas.some(c => c.startsWith('qtde'))) return;
      const idx = colunasDe(baixas, F.COLUNAS), pecas = [];
      for (const linha of linhas.slice(i + 1)) {
        if (linha.length !== l.length) break;
        const peca = pega(linha, idx);
        if (peca.peca) pecas.push(peca);
      }
      if (pecas.length) tabelas.push(pecas);
    });
    return tabelas;
  }
  function todas_as_pecas(html) {
    if (!temTabela(html)) return [];
    const vistas = new Set();
    return _tabelas_do_formulario(linhasDaTabela(html)).flat().filter(p => { const k = chaveDe(p.peca); return !vistas.has(k) && vistas.add(k); });
  }
  function pecas_citadas(pecas, texto) {
    const t = chaveDe(texto);
    return pecas.filter(p => {
      const nome = chaveDe(p.peca);
      if (!nome) return false;
      const primeira = nome.split(' ')[0];
      return t.includes(nome) || (primeira.length >= 4 && !['peca', 'pecas'].includes(primeira) && !!busca(`\\b${escapa(primeira)}\\b`, t));
    });
  }
  function cenario_do_assunto(assunto, conteudo) {
    if (!conteudo) return '';
    const i = sem_acento(assunto).lastIndexOf(sem_acento(conteudo));
    if (i < 0) return '';
    let resto = apara((assunto || '').slice(i + conteudo.length), ' -–');
    resto = troca('\\s+\\d{1,2}/\\d{1,2}(/\\d{2,4})?\\b.*$', '', resto);
    resto = apara(troca('\\s+(est\\.?|est[uú]dio)\\s+[a-z0-9]{1,3}\\s*$', '', resto, 'i'), ' -–.');
    return resto ? bonito(resto) : '';
  }
  function dataLonga(texto) {
    const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(texto || '');
    return m ? dia(+m[3], +m[2], +m[1]) : null;
  }
  function lerFormulario(html, assunto) {
    if (!temTabela(html)) return null;
    const linhas = linhasDaTabela(html), rotulo = c => F.ROTULOS[apara(aparaFim(apara(sem_acento(c)), ':'))];
    const r = { titulo: '', tipo: '', horario: '', conteudo: '', cenario: '', data_necessidade: null, codigo: '', analista: '', local_entrega: '', fornecedor: '', observacoes: '', pecas: [] };
    const i = linhas.findIndex(l => l.length === 1 && casa('solicitacao de .*(tv globo|pjt|pcp)', sem_acento(l[0])));
    if (i >= 0) {
      r.titulo = linhas[i][0];
      r.tipo = tipo_de(r.titulo);
      const m = i + 1 < linhas.length && linhas[i + 1].length === 1 && casa('\\s*(\\d{1,2}\\s*h)?\\s*[-–]?\\s*(.+)$', linhas[i + 1][0], 'i');
      if (m) { r.horario = (m[1] || '').replaceAll(' ', '').toLowerCase(); r.conteudo = bonito(m[2]); }
    }
    for (const l of linhas) for (let j = 0; j < l.length - 1; j++) {
      const campo = rotulo(l[j]);
      if (campo && !r[campo] && !rotulo(l[j + 1])) r[campo] = l[j + 1];
    }
    r.data_necessidade = dataLonga(r.data_necessidade);
    for (const c of ['codigo', 'analista', 'local_entrega', 'fornecedor']) if (['nao se aplica', '-', 'n/a'].includes(sem_acento(r[c]))) r[c] = '';
    if (r.analista) r.analista = bonito(r.analista);
    if (!r.codigo && !r.titulo) return null;
    r.pecas = _tabelas_do_formulario(linhas)[0] || [];
    const texto = semEntidade(html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '\n'));
    const m = busca('Observa[çc][õo]es Gerais:\\s*(.+?)(?:\\n\\s*\\n|$)', texto, 'is');
    if (m) r.observacoes = junta(m[1]);
    r.cenario = cenario_do_assunto(troca(E.PREFIXOS, '', assunto || ''), r.conteudo);
    return r;
  }
  const origemDe = v => cheios(v.cenario, v.produto).join(' - ');
  function planilha_de_pecas(folhas) {
    const colunas = [['nome da peca', 'peca'], ['unid', 'unidade'], ['comprimento', 'comp'], ['espessura', 'esp'], ['altura', 'alt'], ['destino', '_ignorar'], ...F.COLUNAS_TABELA];
    for (const linhas of folhas) for (let i = 0; i < Math.min(15, linhas.length); i++) {
      const idx = {};
      linhas[i].map(c => junta(sem_acento(c).replaceAll('_', ' '))).forEach((c, k) => {
        const a = c && colunas.find(([ch]) => c.startsWith(ch));
        if (a && !(a[1] in idx)) idx[a[1]] = k;
      });
      if (!('peca' in idx) || !('qtde' in idx)) continue;
      const pecas = linhas.slice(i + 1).map(l => pega(l, idx)).filter(v => v.peca).map(v => {
        const medidas = cheios(v.comp, v.esp, v.alt).join(' x ');
        return { peca: v.peca, qtde: v.qtde, unidade: v.unidade || (v.qtde ? 'PC' : ''), origem: origemDe(v), observacao: v.observacao || '', ambiente: '',
                 dimensoes: v.dimensoes || (medidas ? medidas + ' m' : '') };
      });
      if (pecas.length) return { cabecalho: linhas[i], pecas };
      break;
    }
    return null;
  }
  function tabela_de_pecas(html) {
    if (!temTabela(html)) return null;
    const linhas = linhasDaTabela(html);
    for (let i = 0; i < linhas.length; i++) {
      const l = linhas[i], baixas = l.map(c => apara(sem_acento(c))), idx = colunasDe(baixas, F.COLUNAS_TABELA);
      if (!('peca' in idx) || !('qtde' in idx)) continue;
      const e_ambiente = 'observacao' in idx && baixas[idx.observacao].includes('ambiente'), pecas = [];
      for (const linha of linhas.slice(i + 1)) {
        if (linha.length !== l.length) break;
        const v = pega(linha, idx), obs = v.observacao || '';
        if (v.peca) pecas.push({ peca: v.peca, qtde: v.qtde, unidade: v.qtde ? 'PC' : '', origem: origemDe(v), observacao: e_ambiente ? '' : obs,
                                 ambiente: e_ambiente ? obs : '', dimensoes: v.dimensoes || '' });
      }
      if (pecas.length) return { cabecalho: l, pecas };
    }
    return null;
  }
  function ambiente(texto) {
    const t = junta((texto || '').toUpperCase()), k = t.indexOf(' - ');
    let principal = k < 0 ? t : t.slice(0, k);
    const m = casa(F.APTO, principal);
    if (m) principal = `APTO ${(m[3] || 'DE').toUpperCase()} ` + principal.slice(m[0].length);
    return [apara(principal), k < 0 ? '' : apara(t.slice(k + 3))];
  }
  function separar_origem(pecas, conhecidos) {
    const base = new Set(conhecidos.filter(Boolean).map(c => apara(sem_acento(c))));
    const partes = pecas.map(p => {
      const s = sigla_com_sublinhado(p.origem);
      return (s ? `${s[1]} - ${apara(p.origem.split('_')[0])}` : p.origem || '').split(' - ').map(x => apara(x)).filter(Boolean);
    });
    const com_dois = partes.filter(ps => ps.length >= 2);
    const igual = f => com_dois.length >= 2 && new Set(com_dois.map(ps => sem_acento(f(ps)))).size === 1;
    const primeiro_igual = igual(ps => ps[0]), ultimo_igual = igual(ps => ps[ps.length - 1]);
    return partes.map(ps => {
      if (ps.length < 2) return ['', ps[0] || ''];
      const ult = ps[ps.length - 1], s_ini = produto_da_sigla(ps[0]), s_fim = produto_da_sigla(ult);
      const a = base.has(sem_acento(ps[0])) || !!s_ini, b = base.has(sem_acento(ult)) || !!s_fim;
      return (a && !b) || (!a && !b && primeiro_igual && !ultimo_igual) ? [s_ini || ps[0], ps.slice(1).join(' - ')] : [s_fim || ult, ps.slice(0, -1).join(' - ')];
    });
  }
  function item_da_peca(p) {
    const qtd = cheios(p.qtde, p.unidade).join(' ');
    return [p.peca + (p.id_peca ? ` (${p.id_peca})` : '') + (qtd ? ` — ${qtd}` : '') + (p.dimensoes ? ` · ${p.dimensoes}` : ''),
            cheios(p.origem && `Origem: ${p.origem}`, p.observacao && `Obs.: ${p.observacao}`).join(' · ')];
  }
  function anotacaoDoFormulario(f) {
    const resumo = cheios(f.codigo && `Pedido ${f.codigo}`, f.data_necessidade && `necessidade ${ddmmaaaa(f.data_necessidade)}`,
                          (f.pecas || []).length && `${f.pecas.length} peça(s) no checklist`);
    return cheios(f.observacoes && `Observações gerais: ${f.observacoes}`, resumo.join(' · ')).join('\n\n');
  }

  function data_curta(texto) {
    const t = sem_acento(texto), ano = a => a < 100 ? a + 2000 : a;
    let m = busca('(\\d{1,2})\\s*[-/ ]\\s*([a-z]{3})[a-z]*\\.?\\s*[-/ ]\\s*(\\d{2,4})', t);
    if (m && com(D.MESES, m[2])) return dia(ano(+m[3]), D.MESES[m[2]], +m[1]);
    m = /(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(t);
    return m ? dia(ano(+m[3]), +m[2], +m[1]) : null;
  }
  function cabecalho_do_corpo(corpo) {
    const linhas = linhasDe(corpo).filter(l => apara(l)).map(junta), rotulo = l => D.ROTULOS_CORPO[apara(aparaFim(sem_acento(l), ':'))];
    const r = { titulo: '', tipo: '', horario: '', conteudo: '', cenario: '', data_necessidade: null, codigo: '', analista: '', local_entrega: '', fornecedor: '',
                observacoes: '', pecas: [], projeto_ppm: '', data_solicitacao: null, fonte: 'corpo', arquivo: '' };
    const rotulos = Object.keys(D.ROTULOS_CORPO).sort((a, b) => b.length - a.length);
    linhas.forEach((l, i) => {
      const campo = rotulo(l);
      if (campo) {
        if (i + 1 < linhas.length && !r[campo] && !rotulo(linhas[i + 1])) r[campo] = linhas[i + 1];
        return;
      }
      const baixo = sem_acento(l);
      for (const rot of rotulos) {
        const m = casa(`${escapa(rot)}\\s*:?[ \\t]+(?P<v>\\S.*)$`, baixo);
        if (!m) continue;
        if (!r[D.ROTULOS_CORPO[rot]]) r[D.ROTULOS_CORPO[rot]] = apara(l.slice(ini(m, 'v')));
        break;
      }
    });
    if (!r.codigo || !r.conteudo) return null;
    const m = casa('\\s*(\\d{1,2}\\s*h)?\\s*[-–]?\\s*(.*)$', r.conteudo, 'i');
    r.horario = (m[1] || '').replaceAll(' ', '').toLowerCase();
    r.conteudo = bonito(m[2]);
    r.cenario = r.cenario ? bonito(apara(r.cenario, ' -')) : '';
    r.analista = r.analista ? bonito(r.analista) : '';
    if (r.data_necessidade) r.data_necessidade = data_curta(r.data_necessidade);
    for (const c of ['codigo', 'local_entrega', 'fornecedor', 'projeto_ppm', 'observacoes']) {
      const v = junta(r[c]);
      r[c] = ['', '-', 'n/a', 'nao se aplica'].includes(sem_acento(v)) ? '' : v;
    }
    return r;
  }
  function ler_pedido(corpo) {
    const r = cabecalho_do_corpo(corpo);
    if (!r) return null;
    r.aviso = busca(D.AVISO_ANEXO, chaveDe(corpo)) ? 'A lista de peças está no anexo e o motor não conseguiu lê-la — conferir o anexo e preencher o checklist.' : '';
    return r;
  }
  function anotacaoDoPedido(r) {
    const resumo = cheios(r.codigo && `Pedido ${r.codigo}`, r.data_necessidade && `necessidade ${ddmmaaaa(r.data_necessidade)}`, r.projeto_ppm && `Projeto PPM ${r.projeto_ppm}`);
    return cheios(r.aviso && `⚠ ${r.aviso}`, r.observacoes && `Observações da solicitação: ${r.observacoes}`, resumo.join(' · ')).join('\n\n');
  }

  const tipo_do_texto = (...textos) => tiposDe(E.TIPOS, sem_acento(textos.join(' ')));
  function data_escrita(texto) {
    const t = sem_acento(texto), hora = /(\d{1,2}):(\d{2})\s*(am|pm)?/.exec(t);
    let h = hora ? +hora[1] : 0;
    const mi = hora ? +hora[2] : 0;
    if (hora && hora[3] === 'pm' && h < 12) h += 12;
    const m = /(\d{1,2}) de ([a-z]+) de (\d{4})/.exec(t) || /([a-z]+) (\d{1,2}),? (\d{4})/.exec(t);
    let d;
    if (m && com(E.MESES, m[2])) d = dia(+m[3], E.MESES[m[2]], +m[1]);
    else if (m && com(E.MESES, m[1])) d = dia(+m[3], E.MESES[m[1]], +m[2]);
    else d = dataLonga(t);
    return d && h < 24 && mi < 60 ? momento(`${d}T${p2(h)}:${p2(mi)}:00-03:00`) : null;
  }
  function _limpar(texto) {
    let t = (texto || '').replaceAll('\r\n', '\n');
    for (const p of [E.AVISO_LEGAL, E.DESPEDIDA]) { const m = busca(p, t); if (m) t = t.slice(0, m.index); }
    t = troca('^\\s*_{8,}\\s*$', '', troca('<mailto:[^>]+>', '', troca(E.CID, '', t)), 'm');
    return apara(t.split('\n').filter(l => !l.replace(RE_INICIO, '').startsWith('>')).map(l => aparaFim(l)).join('\n').replace(/\n{2,}/g, '\n\n'));
  }
  function parseaddr(s) {
    const FIM = '()<>@,:;."[] \t\r\n', FIM_FRASE = FIM.replace('.', ''), BR = ' \t\r\n';
    let i = 0, notas = [];
    const ha = () => i < s.length;
    const delimitado = (fecha, comNota) => {
      let x = '';
      for (i++; ha();) {
        if (fecha.includes(s[i])) { i++; break; }
        if (comNota && s[i] === '(') { x += delimitado(')\r', true); continue; }
        if (s[i] === '\\') i++;
        if (ha()) x += s[i++];
      }
      return x;
    };
    const nota = () => notas.push(delimitado(')\r', true));
    const pula = () => { let b = ''; while (ha()) { if (BR.includes(s[i])) { if (s[i] !== '\r' && s[i] !== '\n') b += s[i]; i++; } else if (s[i] === '(') nota(); else break; } return b; };
    const atomo = fins => { let x = ''; while (ha() && !fins.includes(s[i])) x += s[i++]; return x; };
    const dominio = () => {
      let x = '';
      while (ha()) {
        if (' \t'.includes(s[i])) i++;
        else if (s[i] === '(') nota();
        else if (s[i] === '[') x += '[' + delimitado(']\r') + ']';
        else if (s[i] === '.') { i++; x += '.'; }
        else if (s[i] === '@') return '';
        else if (FIM.includes(s[i])) break;
        else x += atomo(FIM);
      }
      return x;
    };
    const endereco = () => {
      const l = [], tiraVazio = () => { if (l.length && !apara(l[l.length - 1])) l.pop(); };
      pula();
      while (ha()) {
        const ponto = s[i] === '.';
        if (ponto) { tiraVazio(); l.push('.'); i++; }
        else if (s[i] === '"') l.push('"' + delimitado('"\r').replace(/[\\"]/g, '\\$&') + '"');
        else if (FIM.includes(s[i])) { tiraVazio(); break; }
        else l.push(atomo(FIM));
        const b = pula();
        if (!ponto && b) l.push(b);
      }
      if (s[i] !== '@') return l.join('');
      i++; pula();
      const d = dominio();
      return d ? l.join('') + '@' + d : '';
    };
    const rota = () => {
      let x = '', desvio = false;
      i++; pula();
      while (ha()) {
        if (desvio) { dominio(); desvio = false; }
        else if (s[i] === '>') { i++; break; }
        else if (s[i] === '@') { i++; desvio = true; }
        else if (s[i] === ':') i++;
        else { x = endereco(); i++; break; }
        pula();
      }
      return x;
    };
    const um = () => {
      notas = [];
      pula();
      const de = i, antes = notas, frase = [];
      let r = [];
      while (ha()) {
        if (BR.includes(s[i])) i++;
        else if (s[i] === '"') frase.push(delimitado('"\r'));
        else if (s[i] === '(') nota();
        else if (FIM_FRASE.includes(s[i])) break;
        else frase.push(atomo(FIM_FRASE));
      }
      pula();
      if (!ha()) { if (frase.length) r = [[notas.join(' '), frase[0]]]; }
      else if (s[i] === '.' || s[i] === '@') { i = de; notas = antes; const x = endereco(); r = [[notas.join(' '), x]]; }
      else if (s[i] === ':') { i++; while (ha()) { pula(); if (s[i] === ';') { i++; break; } r = r.concat(um()); } }
      else if (s[i] === '<') { const x = rota(); r = [[frase.join(' ') + (notas.length ? ` (${notas.join(' ')})` : ''), x]]; }
      else if (frase.length) r = [[notas.join(' '), frase[0]]];
      else i++;
      pula();
      if (s[i] === ',') i++;
      return r;
    };
    let abertos = 0;
    for (const c of s.replace(/\\[\s\S]|"(?:\\[\s\S]|[^"\\])*"/g, '')) if ((abertos += (c === '(') - (c === ')')) < 0) break;
    if (abertos) return ['', ''];
    const todos = [];
    while (ha()) { const r = um(); todos.push(...(r.length ? r : [['', '']])); }
    return todos.length === 1 && !todos[0][1].includes('[') ? todos[0] : ['', ''];
  }
  function nome_do_remetente(remetente) {
    let [nome, endereco] = parseaddr(troca('<mailto:[^>]*>', '', remetente || ''));
    if (!nome && endereco) nome = endereco.split('@')[0].replace(/[._]/g, ' ');
    nome = troca('\\s*_\\s*[A-Za-zÀ-ÿ]+\\s*$', '', apara(nome, ' "'));
    return nome ? bonito(nome) : '';
  }
  function conversa(corpo, remetente, data) {
    corpo = (corpo || '').replaceAll('\r\n', '\n');
    const marcas = [...todas(E.CABECALHO, corpo), ...todas(E.ESCREVEU, corpo)].sort((a, b) => a.index - b.index || a[0].length - b[0].length);
    const blocos = [];
    let inicio = 0, autor = remetente, quando = data;
    for (const m of marcas) {
      blocos.push([autor, quando, corpo.slice(inicio, Math.max(inicio, m.index))]);
      inicio = m.index + m[0].length;
      autor = apara(m.groups.de);
      quando = m.groups.data ? data_escrita(m.groups.data) : null;
    }
    blocos.push([autor, quando, corpo.slice(inicio)]);
    return blocos.map(([a, d, texto]) => {
      const desp = busca(E.DESPEDIDA, texto);
      return { autor: nome_do_remetente(a), data: d, texto: _limpar(texto), cids: todas(E.CID, desp ? texto.slice(0, desp.index) : texto).length };
    }).filter(m => m.texto || m.cids).reverse();
  }
  function cenario_do_texto(texto) {
    const m = busca("\\bcen[aá]rio[:\\s]+(?:d[aoe]\\s+)?([A-ZÀ-Ý][\\wÀ-ÿ'’]*(?:\\s+(?:d[aoe]s?\\s+)?[A-ZÀ-Ý0-9][\\wÀ-ÿ'’]*){0,5})", texto || '');
    return m ? apara(m[1]) : '';
  }
  const FRASES = '(?<=[.!?])\\s+|\\n+';
  function datas_citadas(msgs) {
    const p = '\\b(\\d{1,2}/\\d{1,2}(/\\d{2,4})?|dia \\d{1,2}|(em|de|para|no inicio de|no fim de) (janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro))\\b';
    return unicos(msgs.flatMap(m => corta(FRASES, m.texto)).filter(f => busca(p, sem_acento(f))).map(f => apara(f)));
  }
  function _indice_do_pedido(msgs, tabela) {
    if (msgs.length < 2) return 0;
    const nova = sem_acento(msgs[msgs.length - 1].texto);
    return tabela || (nova.length >= 40 && busca(E.PEDE, nova)) ? msgs.length - 1 : 0;
  }
  function _sem_a_tabela(texto, tabela) {
    if (!tabela || !texto) return texto;
    const limpo = c => apara(sem_acento(c)), cab = tabela.cabecalho.filter(c => apara(c)).map(limpo), linhas = texto.split('\n');
    const k = linhas.findIndex((l, i) => cab.length && limpo(l) === cab[0] && (cab.length < 2 || linhas.slice(i + 1, i + 3).some(x => limpo(x) === cab[1])));
    if (k < 0) return texto;
    const antes = aparaFim(linhas.slice(0, k).join('\n'));
    let nota = `(tabela com ${tabela.pecas.length} linha(s) de peças → checklist do cartão)`;
    const soma = tabela.pecas.reduce((s, p) => s + +((p.qtde || '').replace(/\D/g, '') || 1), 0), dito = busca('\\b(\\d{1,4})\\s+pe[cç]as\\b', antes, 'i');
    if (dito && soma && +dito[1] !== soma) nota += `\n⚠️ O e-mail diz ${dito[1]} peças, mas a tabela soma ${soma} unidade(s) — confirmar com a produção.`;
    return apara(antes + '\n\n' + nota);
  }
  const ehFormulario = m => !!busca(E.MARCA_FORMULARIO, sem_acento(m.texto));
  function _form_antigo(form, msgs, i) {
    if (!form || msgs.length < 2 || i !== msgs.length - 1) return false;
    const nova = msgs[i];
    if (!nova.data || ehFormulario(nova)) return false;
    const hoje = diaDe(nova.data, SP);
    if (form.data_necessidade) return form.data_necessidade < hoje;
    const ms = msgs.slice(0, -1).filter(m => m.data && ehFormulario(m)).map(m => m.data.ms);
    return ms.length > 0 && (Date.parse(hoje) - Date.parse(diaDe({ ms: Math.min(...ms), fuso: SP }))) / 864e5 > 14;
  }
  function _entregue(peca, depois) {
    const primeira = chaveDe(peca.peca).split(' ')[0];
    return primeira.length >= 3 && depois.some(m => corta(FRASES, sem_acento(m.texto)).some(f => busca(`\\b${escapa(primeira)}s?\\b`, f) && busca(E.ENTREGUE, f)));
  }
  function _pendentes_da_conversa(msgs, pecas, ja) {
    const vistas = new Set(ja.map(p => chaveDe(p.peca))), saida = [];
    msgs.slice(0, -1).forEach((m, k) => {
      const t = sem_acento(m.texto);
      if (ehFormulario(m) || !busca(E.PEDE, t) || !busca('\\bqtde\\b', t)) return;
      for (const p of pecas_citadas(pecas, m.texto)) {
        if (vistas.has(chaveDe(p.peca)) || _entregue(p, msgs.slice(k + 1))) continue;
        vistas.add(chaveDe(p.peca));
        saida.push([p, m]);
      }
    });
    return saida;
  }
  function entender_conversa(corpo, remetente, data, html, assunto) {
    let form = lerFormulario(html, assunto);
    const msgs = conversa(corpo, remetente, data), tabela = form ? null : tabela_de_pecas(html);
    if (!msgs.length) return { solicitante: (form && form.analista) || nome_do_remetente(remetente), data, cenario: form ? form.cenario : '',
                               anotacao: form ? anotacaoDoFormulario(form) : '', conversa: [], formulario: form, tabela };
    const i = _indice_do_pedido(msgs, tabela), original = msgs[i], depois = msgs.filter((_, k) => k !== i);
    let antigo = null, pendentes = [];
    if (_form_antigo(form, msgs, i)) {
      let pecas = todas_as_pecas(html);
      if (!pecas.length) pecas = form.pecas;
      const citadas = pecas_citadas(pecas, original.texto);
      pendentes = _pendentes_da_conversa(msgs, pecas, citadas);
      const novas = citadas.concat(pendentes.map(([p]) => p));
      antigo = { conteudo: form.conteudo, cenario: form.cenario, codigo: form.codigo, pecas: novas.length ? novas : form.pecas, antigo: true };
      form = null;
    }
    const partes = [form ? anotacaoDoFormulario(form) : antigo ? original.texto : _sem_a_tabela(original.texto, tabela)];
    const datas = datas_citadas(form ? depois : antigo ? [original] : msgs), texto_do_pedido = partes[0];
    if (datas.length) partes.push('📅 Datas citadas no e-mail (confirmar a entrega):\n' + datas.map(d => `• ${d}`).join('\n'));
    let prazo = null, trecho;
    if (!form) {
      const inicio = original.data || data, ref = inicio ? diaDe(inicio, SP) : null;
      [prazo, trecho] = prazo_do_texto(texto_do_pedido, ref);
      if (!prazo) [prazo, trecho] = prazo_do_texto(partes.filter(Boolean).join('\n'), ref);
      if (prazo) partes.push(`📅 Prazo lido do e-mail: “${trecho}” (confira)`);
    }
    if (antigo) {
      const novas = antigo.pecas.filter(p => !pendentes.some(([x]) => x === p)).map(p => p.peca).join(', ');
      partes.push(`ℹ️ A conversa traz o formulário antigo ${antigo.codigo || ''} — dele vieram só o conteúdo, o cenário e a(s) peça(s) citada(s) no pedido novo: ${novas || '—'}.`.replaceAll('  ', ' '));
      for (const [p, m] of pendentes) {
        const qtd = cheios(p.qtde, p.unidade).join(' ');
        partes.push(`📌 Também pendente, do pedido de ${m.autor || 'resposta anterior'}${m.data ? ' de ' + ddmm(diaDe(m.data)) : ''}: ${p.peca}${qtd ? ' — ' + qtd : ''}${p.origem ? ' · origem ' + p.origem : ''} (nenhuma mensagem depois diz que foi entregue — confira).`);
      }
    }
    const ordem = [original, ...msgs.slice(0, i).reverse(), ...msgs.slice(i + 1)], f = form || antigo;
    return { solicitante: (form && form.analista) || original.autor || nome_do_remetente(remetente), data: original.data || data, formulario: f, prazo, tabela,
             pedido: original.texto, anterior: i > 0 ? msgs[i - 1].texto : '',
             cenario: (f && f.cenario) || ordem.map(m => cenario_do_texto(m.texto)).find(Boolean) || '', anotacao: partes.filter(Boolean).join('\n\n'),
             conversa: depois.map(m => ({ autor: m.autor, data: m.data ? iso(m.data) : null, texto: m.texto })) };
  }
  function _novela_conhecida(valor, conhecidos) {
    if (!valor) return '';
    const sigla = produto_da_sigla(valor);
    if (sigla) return sigla;
    const chave = new Map();
    for (const n of [...conhecidos, ...nomesDasSiglas].filter(Boolean)) { const k = apara(sem_acento(n)); if (!chave.has(k)) chave.set(k, n); }
    const achado = parecido(apara(sem_acento(valor)), chave.keys(), 0.85);
    return achado !== null ? bonito(chave.get(achado)) : '';
  }
  function _nome_conhecido(valor, conhecidos) {
    if (!valor) return '';
    const sigla = siglaDe(apara(sem_acento(valor)));
    if (sigla) return sigla;
    const achado = parecido(sem_acento(valor), conhecidos.map(sem_acento), 0.85);
    return achado !== null ? conhecidos.find(c => sem_acento(c) === achado) : bonito(valor);
  }
  function _produto_antes_do_cenario(lido, corpo, conhecidos) {
    const nome = apara(lido.conteudo || '');
    if (!nome || lido.cenario) return lido;
    const achados = todas(`([a-z0-9][a-z0-9 ]{1,40}?)\\s*[-–—]\\s*${escapa(chaveDe(nome))}\\b`, chaveDe(corpo));
    if (!achados.length || _novela_conhecida(nome, conhecidos)) return lido;
    for (const m of achados) {
      const palavras = palavrasDe(m[1]);
      for (let i = 0; i < palavras.length; i++) {
        const produto = _novela_conhecida(palavras.slice(i).join(' '), conhecidos);
        if (produto) return { ...lido, conteudo: produto, cenario: nome };
      }
    }
    return lido;
  }
  function ler_email(email, conhecidos) {
    const assunto = apara(troca(E.PREFIXOS, '', email.assunto)) || 'Pedido por e-mail';
    const assunto_lido = sigla_com_sublinhado(assunto) ? assunto : troca('\\s*_\\s*', ' - ', assunto);
    let lido = ler_titulo(assunto_lido, conhecidos);
    for (const k of ['conteudo', 'cenario']) if (busca('\\bpecas?\\b', sem_acento(lido[k]))) lido[k] = '';
    const conv = entender_conversa(email.corpo, email.de, email.data, email.html, email.assunto);
    const texto = entender(assunto_lido, conv.anotacao || email.corpo, email.data ? diaDe(email.data) : null);
    if (texto.assunto) {
      const { resto, acao } = texto.assunto;
      lido = { conteudo: resto.length ? ler_titulo(resto[0], conhecidos).conteudo : '', cenario: bonito(resto.slice(1).join(' - ')), solicitante: '', tipo: tipo_de(acao) || lido.tipo };
    }
    const sig = sigla_no_assunto(assunto);
    if (sig) {
      lido = { ...lido, conteudo: sig.conteudo, cenario: sig.cenario || lido.cenario };
      if (sig.gravacao && !conv.anotacao.includes('Gravação')) conv.anotacao = apara(conv.anotacao + `\nGravação: ${sig.gravacao}`);
    }
    lido = _produto_antes_do_cenario(lido, email.corpo, conhecidos);
    let form = { ...(conv.formulario || {}) }, falta_pdf = false;
    if (!tem(form) && conv.tabela) form = { pecas: conv.tabela.pecas, tabela_no_corpo: true };
    if (!vale(form.pecas)) {
      falta_pdf = email.temPdf;
      const novo = ler_pedido(email.corpo);
      if (novo) {
        const meio = form;
        form = { ...novo };
        for (const [k, v] of Object.entries(meio)) if (vale(v) && !vale(novo[k])) form[k] = v;
        let resto = conv.anotacao || '';
        if (tem(meio)) resto = apara(resto.replace(anotacaoDoFormulario(meio), ''));
        if (busca('gerada pelo sistema|pecas contidas nesta solicitacao', sem_acento(resto))) resto = '';
        conv.anotacao = cheios(anotacaoDoPedido(novo), resto).join('\n\n');
      }
    }
    if (!vale(form.pecas)) for (const folhas of email.planilhas) {
      const t = planilha_de_pecas(folhas);
      if (t) { form = { ...form, pecas: t.pecas, tabela_no_corpo: true }; break; }
    }
    if (form.conteudo && !form.cenario) {
      const d = desmontar_linha(form.conteudo, conhecidos);
      if (d) {
        form.conteudo = d.conteudo; form.cenario = d.cenario;
        const extra = cheios(d.observacao && `Obs. do pedido: ${d.observacao}`, d.gravacao && `Gravação: ${d.gravacao}`);
        if (extra.length) conv.anotacao = apara([conv.anotacao, ...extra].join('\n'));
      }
    }
    const sgpc = busca('\\bId\\s*SGPC\\s*[:\\-]?\\s*(\\d{4,7})', email.assunto, 'i');
    if (sgpc && !conv.anotacao.includes('SGPC')) conv.anotacao = apara(conv.anotacao + `\nSGPC ${sgpc[1]}`);
    const rot = texto.rotulos, pedido = conv.pedido || '';
    const tipo = form.tipo || lido.tipo || tipo_do_texto(assunto, pedido) || tipo_do_texto(assunto, email.corpo.slice(0, 3000));
    if (!texto.itens.length && busca(T.ESSA_PECA, pedido) && conv.anterior) {
      const pc = peca_citada(conv.anterior);
      if (pc) {
        const novela = _novela_conhecida(pc.de, conhecidos);
        texto.itens = [{ nome: pc.nome, qtd: pc.qtd }];
        texto.origem_novela = novela;
        texto.origem = texto.origem || (novela ? '' : pc.de);
      }
    }
    let conteudo = form.conteudo || _nome_conhecido(rot.conteudo, conhecidos) || lido.conteudo;
    let cenario = form.cenario || bonito(rot.cenario) || lido.cenario || conv.cenario;
    if (!conteudo && !cenario && texto.origem) {
      const d = ler_titulo(texto.origem, [...nomesDasSiglas, ...conhecidos]);
      if (d.conteudo) { conteudo = d.conteudo; cenario = texto.origem = d.cenario; }
    }
    const local_do_texto = sem_acento(tipo).startsWith('recolh') ? '' : local_de_entrega(conv.anotacao);
    return { assunto, form, conversa: conv, texto, tipo_demanda: tipo, conteudo, cenario, falta_pdf,
             local_entrega: form.local_entrega || local_de_entrega(rot.local || '') || bonito(rot.local) || local_do_texto || texto.destino,
             codigo_cliente: form.codigo || texto.codigo, prazo: form.data_necessidade || texto.datas.entrega || conv.prazo || '',
             solicitante: conv.solicitante || lido.solicitante };
  }
  function montar_titulo(conteudo, cenario, tipo, solicitante, assunto) {
    return conteudo || cenario ? cheios(conteudo, cenario, tipo, solicitante).map(p => p.toUpperCase()).join(' - ') : (tipo ? tipo.toUpperCase() + ' - ' : '') + assunto;
  }
  function prever_pecas(form, texto, conteudo, cenario, conhecidos) {
    if (vale(form.pecas)) {
      const origens = separar_origem(form.pecas, conhecidos), grupos = new Map();
      form.pecas.forEach((p, k) => {
        const [produto, cen] = origens[k], [amb, detalhe] = ambiente(p.ambiente), lugar = amb || junta(cen);
        if (!grupos.has(lugar)) grupos.set(lugar, []);
        grupos.get(lugar).push([amb ? { ...p, observacao: detalhe } : p, produto]);
      });
      const varias = new Set(origens.filter(([p]) => p).map(([p]) => bonito(p))).size > 1;
      return [...grupos].map(([lugar, itens]) => {
        const titulo = varias && itens[0][1] && lugar ? `${itens[0][1].toUpperCase()} - ${lugar}` : lugar;
        return [(titulo ? `Peças: ${titulo}` : form.codigo ? `Peças do pedido ${form.codigo}` : 'Peças do pedido').slice(0, 300),
                itens.map(([p, produto]) => item_da_peca(produto || lugar ? { ...p, origem: cheios(lugar, produto).join(' - ') } : p))];
      });
    }
    if (!texto.itens.length) return [];
    const obs = cheios(texto.destino && `destino: ${texto.destino}`, texto.datas.volta_texto).join(' · '), lugar = texto.origem_novela || cenario || conteudo;
    return [[(lugar ? `Peças: ${lugar.toUpperCase()}` : 'Peças do pedido').slice(0, 300), texto.itens.map(it => [(it.nome + (it.qtd ? ` — ${it.qtd} PC` : '')).slice(0, 500), obs])]];
  }

  function servico(tipo) { const t = sem_acento(tipo), a = V._PARA_SERVICO.find(([p]) => t.includes(p)); return a ? a[1] : ''; }
  function ordem(serv, local, texto, sem_tabela) {
    const itens = sem_tabela ? texto.itens : [], [prep, onde] = texto.onde_esta;
    const uma = itens.length === 1 && (itens[0].qtd === null || itens[0].qtd === 1), pecas = uma ? 'A PEÇA' : 'AS PEÇAS';
    const esta = onde ? ` QUE SE ENCONTRA${uma ? '' : 'M'} ${prep} ${onde.toUpperCase()}` : '';
    const destino = !local || sem_acento(local).startsWith('pre-montagem') ? 'PARA A PRÉ MONTAGEM' : `PARA ${local.toUpperCase()}`;
    const linha = serv === 'RECOLHIMENTO' ? `RECOLHER ${pecas}${esta}${local ? ' ' + destino : ''}.` : serv === 'DESCARTE' ? `MOVIMENTAR ${pecas}${esta} PARA O DESCARTE.`
      : serv === 'DESPRODUÇÃO' ? 'DESPRODUZIR AS PEÇAS DO PEDIDO.' : `MOVIMENTAR ${pecas}${esta} ${destino}.`;
    return cheios(linha, ...itens.slice(0, 5).map(i => i.nome.toUpperCase()), texto.entregar_para && `ENTREGAR PARA ${texto.entregar_para.toUpperCase()}.`).join('\n');
  }
  const _limpa = texto => apara(linhasDe(troca(V._INVISIVEIS, '', texto || '')).map(junta).join('\n').replace(/\n{3,}/g, '\n\n'));

  async function abrirZip(b64) {
    const b = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), v = new DataView(b.buffer), arquivos = new Map();
    let f = b.length - 22;
    while (f >= 0 && v.getUint32(f, true) !== 0x06054b50) f--;
    if (f < 0) throw new Error('não é um arquivo .xlsx');
    for (let n = v.getUint16(f + 10, true), p = v.getUint32(f + 16, true); n--;) {
      const nome = new TextDecoder().decode(b.subarray(p + 46, p + 46 + v.getUint16(p + 28, true)));
      arquivos.set(nome, { como: v.getUint16(p + 10, true), tam: v.getUint32(p + 20, true), pos: v.getUint32(p + 42, true) });
      p += 46 + v.getUint16(p + 28, true) + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return async nome => {
      const a = arquivos.get(nome);
      if (!a) return null;
      const de = a.pos + 30 + v.getUint16(a.pos + 26, true) + v.getUint16(a.pos + 28, true), dados = b.subarray(de, de + a.tam);
      const texto = a.como ? await new Response(new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(dados);
      return new DOMParser().parseFromString(texto, 'text/xml');
    };
  }
  async function folhasDaPlanilha(b64) {
    const abrir = await abrirZip(b64), por = (x, n) => x ? [...x.getElementsByTagNameNS('*', n)] : [];
    const textos = x => por(x, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
    const comuns = por(await abrir('xl/sharedStrings.xml'), 'si').map(textos);
    const alvos = Object.fromEntries(por(await abrir('xl/_rels/workbook.xml.rels'), 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target')]));
    const folhas = [];
    for (const s of por(await abrir('xl/workbook.xml'), 'sheet')) {
      const alvo = alvos[[...s.attributes].find(a => a.localName === 'id' && a.prefix).value] || '';
      const linhas = [];
      for (const l of por(await abrir(alvo.startsWith('/') ? alvo.slice(1) : 'xl/' + alvo), 'row')) {
        const celulas = [];
        for (const c of por(l, 'c')) {
          const letras = /^[A-Z]+/.exec(c.getAttribute('r') || ''), tipo = c.getAttribute('t'), v = por(c, 'v')[0];
          const k = letras ? [...letras[0]].reduce((n, x) => n * 26 + x.charCodeAt(0) - 64, 0) - 1 : celulas.length;
          let t = tipo === 'inlineStr' ? textos(c) : v ? v.textContent : '';
          if (tipo === 's') t = comuns[+t] || '';
          else if (tipo === 'b') t = t === '1' ? 'True' : 'False';
          else if ((!tipo || tipo === 'n') && t) t = String(+t);
          while (celulas.length < k) celulas.push('');
          celulas[k] = apara(t);
        }
        const n = +l.getAttribute('r') || linhas.length + 1;
        while (linhas.length < n - 1) linhas.push([]);
        linhas.push(celulas);
      }
      folhas.push(linhas);
    }
    return folhas;
  }

  async function montar(d) {
    const anexos = (d.anexos || []).slice(0, 10), planilhas = [];
    let planilha_com_erro = '';
    for (const a of anexos) if (/\.xls[xm]$/i.test(a.nome || '')) {
      try { planilhas.push(await folhasDaPlanilha(a.b64)); } catch (e) { planilha_com_erro = a.nome; }
    }
    const texto = (v, n) => String(v || '').slice(0, n);
    const email = { assunto: texto(d.assunto, 500), de: texto(d.de, 500), corpo: texto(d.corpo, 300000), html: texto(d.html, 2000000), data: momento(d.data),
                    planilhas, temPdf: anexos.some(a => /\.pdf$/i.test(a.nome || '')) };
    const conhecidos = unicos([...nomesDasSiglas, ...(d.conhecidos || []).slice(0, 600).filter(c => apara(String(c))).map(c => String(c).slice(0, 80))]);
    const m = ler_email(email, conhecidos), { conversa: conv, form } = m, serv = servico(m.tipo_demanda);
    return {
      formulario: tem(form) && !form.tabela_no_corpo && !form.antigo,
      campos: { tipo_demanda: serv, conteudo: m.conteudo, cenario: m.cenario, local_entrega: m.local_entrega, codigo_cliente: m.codigo_cliente, prazo: m.prazo, solicitante: m.solicitante },
      titulo: montar_titulo(m.conteudo, m.cenario, serv, m.solicitante, m.assunto),
      ordem: ordem(serv, m.local_entrega, m.texto, !vale(form.pecas)),
      servico_lido: m.tipo_demanda,
      tipos: V.SERVICOS,
      listas_pecas: prever_pecas(form, m.texto, m.conteudo, m.cenario, conhecidos).map(([titulo, linhas]) => ({ titulo, itens: linhas.map(([x, o]) => (x + (o ? ` · ${o}` : '')).slice(0, 500)).slice(0, 200) })),
      assunto: email.assunto,
      pedido_em: conv.data ? iso(conv.data) : null,
      anotacao: _limpa(conv.anotacao).slice(0, 15000),
      conversa: conv.conversa.slice(0, 30).map(c => ({ ...c, texto: c.texto.slice(0, 1500) })),
      falta_pdf: m.falta_pdf, planilha_com_erro,
    };
  }
  return { montar, pecas: { bonito, ler_titulo, local_de_entrega, entender, desmontar_linha, sigla_no_assunto, nome_do_remetente, prazo_do_texto, data_escrita, data_curta } };
})();
