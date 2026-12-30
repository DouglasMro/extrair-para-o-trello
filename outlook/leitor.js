const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
importScripts(PYODIDE + 'pyodide.js');

let py, libsProntas = null;

async function iniciar() {
  const [p, resp] = await Promise.all([loadPyodide({ indexURL: PYODIDE }), fetch('motor.json')]);
  if (!resp.ok) throw new Error('motor.json ' + resp.status);
  const { arquivos, libs } = await resp.json();
  await p.loadPackage('tzdata', { messageCallback() {} });
  p.FS.mkdirTree('/app/motor');
  for (const [nome, texto] of Object.entries(arquivos)) p.FS.writeFile('/app/motor/' + nome, texto);
  p.runPython(`
import sys, json
sys.path.insert(0, "/app")
from motor import previa
def ler(texto):
    return json.dumps(previa.montar(json.loads(texto)), ensure_ascii=False)
`);
  py = p;
  return libs;
}
const pronto = iniciar();

async function carregarLibs(libs) {
  for (const nome of libs) {
    const r = await fetch('libs/' + nome);
    if (!r.ok) throw new Error(nome + ' ' + r.status);
    py.unpackArchive(await r.arrayBuffer(), 'wheel');
  }
}

onmessage = async ({ data: { id, dados } }) => {
  try {
    const libs = await pronto;
    if ((dados.anexos || []).length) {
      libsProntas = libsProntas || carregarLibs(libs);
      try { await libsProntas; } catch (e) { libsProntas = null; throw e; }
    }
    const ler = py.globals.get('ler');
    postMessage({ id, resposta: JSON.parse(ler(JSON.stringify(dados))) });
    ler.destroy();
  } catch (e) {
    postMessage({ id, resposta: { erro: 'O motor não conseguiu ler este e-mail (' + String(e.message || e).trim().split('\n').pop().slice(0, 160) + ').' } });
  }
};
