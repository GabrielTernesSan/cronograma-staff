const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, filename);
const { saved } = require("../lib/progresso.ts");
const agenda = require("../lib/data/agenda.ts");
const { novoCard } = require("../lib/revisao.ts");
const state = (done = [], valores = {}, cards = {}) => ({ done: new Set(done), valores, cards });
const KEY = "cronograma-staff:v5:local";

// Executa o hook com armazenamento, rede e relógio controlados, sem tocar no banco real.
function abrir(inicial = state()) {
  const storage = new Map([[KEY, JSON.stringify(saved(inicial))], ["cronograma-staff:token", "token"]]);
  const slots = [], effects = [], timers = new Map(), requests = [];
  let cursor = 0, dirty = true, api, useProgress, timerId = 0;
  const memo = (fn, deps) => {
    const i = cursor++, old = slots[i];
    if (!old || deps.some((x, j) => !Object.is(x, old.deps[j]))) slots[i] = { deps, value: fn() };
    return slots[i].value;
  };
  const react = {
    useState(value) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = value;
      return [slots[i], next => { slots[i] = typeof next === "function" ? next(slots[i]) : next; dirty = true; }];
    },
    useRef(value) { const i = cursor++; return slots[i] ??= { current: value }; },
    useMemo: memo,
    useCallback: (fn, deps) => memo(() => fn, deps),
    useEffect(fn, deps) { memo(() => { effects.push(fn); }, deps); },
  };
  const module = { exports: {} };
  const context = vm.createContext({
    module, exports: module.exports,
    require: id => id === "react" ? react : require("../lib/" + id.slice(2) + ".ts"),
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v), removeItem: k => storage.delete(k) },
    fetch: (url, options) => new Promise(resolve => requests.push({ options, respond: (body, status = 200) => resolve({ ok: status >= 200 && status < 300, status, json: async () => body }) })),
    setTimeout: fn => { timers.set(++timerId, fn); return timerId; },
    clearTimeout: id => timers.delete(id),
  });
  vm.runInContext(ts.transpileModule(fs.readFileSync(require.resolve("../lib/useProgress.ts"), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, context);
  useProgress = module.exports.useProgress;
  const render = () => {
    for (let n = 0; dirty; n++) {
      assert.ok(n < 30, "renderizações não estabilizaram");
      cursor = 0; dirty = false; api = useProgress();
      effects.splice(0).forEach(fn => fn());
    }
  };
  render();
  return {
    get api() { return api; }, storage, requests,
    async settle() { for (let i = 0; i < 20; i++) { await Promise.resolve(); render(); } },
    async tick() { render(); const pending = [...timers.values()]; timers.clear(); pending.forEach(fn => fn()); await this.settle(); },
    body(i) { return JSON.parse(requests[i].options.body); },
  };
}

async function main() {
  // Uma sessão desmarcada conserva as demais quando o item foi marcado inteiro no mapa.
  const tarefa = agenda.TAREFAS.find(t => t.sessao);
  const sessoes = agenda.idsDaTarefa(tarefa.baseId).slice(1);
  const app = abrir(state([tarefa.baseId]));
  app.requests[0].respond({ dados: saved(state([tarefa.baseId])), rev: 1 }); await app.settle();
  assert.equal(app.api.loaded, true);
  app.api.setMany(agenda.idsParaMarcar(tarefa, false, app.api.done), false); await app.tick();
  assert.equal(app.api.done.has(tarefa.baseId), false);
  assert.equal(app.api.done.has(tarefa.id), false);
  assert.ok(sessoes.filter(id => id !== tarefa.id).every(id => app.api.done.has(id)));
  assert.equal(app.body(1).baseRev, 1);
  app.requests[1].respond({ ok: true, rev: 2 }); await app.settle();
  assert.equal(app.api.sync, "salvo");
  assert.ok(![...app.storage.keys()].some(k => k.includes(":pendente:")));
  // A marcação parcial continua parcial depois de fechar e abrir o aplicativo.
  const reaberto = abrir(state(JSON.parse(app.storage.get(KEY)).done));
  reaberto.requests[0].respond({ dados: saved(state(app.body(1).done)), rev: 2 }); await reaberto.settle();
  assert.equal(reaberto.api.done.has(tarefa.id), false);
  assert.ok(sessoes.filter(id => id !== tarefa.id).every(id => reaberto.api.done.has(id)));

  // Edição durante o PUT e mudança em outro aparelho: o 409 preserva as três alterações.
  const concorrente = abrir();
  concorrente.requests[0].respond({ dados: saved(state()), rev: 1 }); await concorrente.settle();
  concorrente.api.toggle("a", true); await concorrente.tick();
  concorrente.api.toggle("b", true); await concorrente.settle();
  const cardLocal = novoCard("local", "Pergunta local", "Resposta", "2026-11-30");
  const cardRemoto = novoCard("remoto", "Pergunta remota", "Resposta", "2026-11-30");
  concorrente.api.salvarCard(cardLocal); await concorrente.settle();
  concorrente.requests[1].respond({ dados: saved(state(["c"], {}, { [cardRemoto.id]: cardRemoto })), rev: 2 }, 409); await concorrente.settle();
  assert.deepEqual(concorrente.body(2).done, ["a", "b", "c"]);
  assert.equal(concorrente.body(2).baseRev, 2);
  assert.deepEqual(concorrente.body(2).cards, { [cardLocal.id]: cardLocal, [cardRemoto.id]: cardRemoto });
  concorrente.requests[2].respond({ ok: true, rev: 3 }); await concorrente.settle(); await concorrente.tick();
  assert.equal(concorrente.api.sync, "salvo");
  assert.equal(concorrente.requests.length, 3, "não deve reenviar o que já foi confirmado");

  // Falha de leitura nunca vira uma nuvem vazia: antes de gravar, relê a base.
  const falha = abrir(state(["local"]));
  falha.requests[0].respond({}, 500); await falha.settle();
  assert.equal(falha.api.sync, "erro");
  falha.api.setToken("novo"); await falha.settle();
  assert.equal(falha.requests[1].options?.method, undefined, "deve fazer GET antes do PUT");
  falha.requests[1].respond({ dados: saved(state(["nuvem"])), rev: 7 }); await falha.settle();
  assert.deepEqual(falha.body(2).done, ["local", "nuvem"]);
  assert.equal(falha.body(2).baseRev, 7);
  falha.requests[2].respond({ ok: true, rev: 8 }); await falha.settle();
  assert.equal(falha.api.sync, "salvo");
  console.log("Progresso OK: sessões, reabertura, conflito durante envio e recuperação de falha de leitura.");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
