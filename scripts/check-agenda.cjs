const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, filename);

const { TAREFAS, tarefaById, pilarDe, feita, idsParaMarcar, montarDia, proximaTarefa, proximoDiaDeEstudo, diaDaSemana, pendentes, previsaoMes, metaMes, deCalendario, naParte } = require("../lib/data/agenda.ts");
const { rebase, comoAtual, iguais, migrarId, saved, parse, atual, VAZIO } = require("../lib/progresso.ts");

// Sincronização (junção de três vias): reaplica sobre a nuvem só o que mudou no local desde a base
{
  const st = (done, valores = {}, legacy) => ({ done: new Set(done), valores, legacy });
  const ids = s => [...s.done].sort();
  // Outra aba marcou c; aqui marquei a e desmarquei b: as três mudanças sobrevivem
  const r1 = rebase(st(["a"], { e1: "meu", e3: "x" }), st(["b"], { e1: "velho", e3: "x" }), st(["b", "c"], { e1: "velho", e2: "dela", e3: "x" }));
  assert.deepEqual(ids(r1), ["a", "c"], "desmarcar aqui não ressuscita; marcação da outra aba fica");
  assert.deepEqual(r1.valores, { e1: "meu", e2: "dela", e3: "x" });
  // Zerar aqui enquanto outra aba marcou algo novo: some só o que este cliente conhecia
  const r2 = rebase(st([]), st(["a", "b"], { e1: "x" }), st(["a", "b", "z"], { e1: "x" }));
  assert.deepEqual(ids(r2), ["z"], "zerar não volta atrás");
  assert.deepEqual(r2.valores, {}, "evidência apagada aqui continua apagada");
  // A zerou antes; B (base antiga) marcou y: o progresso velho não volta
  assert.deepEqual(ids(rebase(st(["a", "b", "y"]), st(["a", "b"]), st([]))), ["y"]);
  // Primeiro contato do aparelho (sem base): união
  assert.deepEqual(ids(rebase(st(["a"]), VAZIO, st(["b"]))), ["a", "b"]);
  assert.ok(iguais(rebase(st(["a"]), st(["a"]), st(["a"])), st(["a"])));
  // Nuvem v4: não conta como avanço, vira histórico; soma com histórico local (inclusive v4 só com evidências)
  const v4 = { version: 4, savedAt: "2026-11-20T00:00:00.000Z", done: ["m01-fundamentos-s1"], valores: { "lab-01-e1": "x" } };
  assert.equal(comoAtual(v4).done.size, 0, "v4 da nuvem não conta como avanço");
  assert.deepEqual(comoAtual(v4).legacy, { done: ["m01-fundamentos-s1"], valores: { "lab-01-e1": "x" } });
  assert.ok(comoAtual({ version: 4, done: [], valores: { "lab-01-e1": "x" } }).legacy, "v4 só com evidências também vira histórico");
  const comLocal = rebase(st([], {}, { done: ["velho"], valores: { e9: "local" } }), VAZIO, comoAtual(v4));
  assert.deepEqual(comLocal.legacy.done.sort(), ["m01-fundamentos-s1", "velho"], "históricos local e da nuvem somados");
  assert.deepEqual(comLocal.legacy.valores, { "lab-01-e1": "x", e9: "local" });
  assert.ok(atual(saved(VAZIO)) && !atual(v4) && parse(v4));
  // IDs da v5 que mudaram depois do recomeço migram; os demais ficam como estão
  assert.equal(migrarId("m02-readme-r1"), "m11-readme-r1");
  assert.equal(migrarId("m01-fundamentos-r3"), "m01-fundamentos-r2");
  assert.equal(migrarId("m01-fundamentos-r2"), null);
  assert.equal(migrarId("m02-readme-r1~s1"), null, "sessão de item que mudou não migra");
  assert.equal(migrarId("m01-python-r1~s2"), "m01-python-r1~s2");
  assert.deepEqual([...parse({ version: 5, done: ["m08-behavioral-p", "m01-python-s1"], valores: {} }).done].sort(), ["m01-python-s1", "m09-behavioral-p"]);
  assert.deepEqual([...parse(v4).done], ["m01-fundamentos-s1"], "versão anterior não passa pela migração");
  // Migração uma vez só: o que já foi salvo na revisão atual de IDs não migra de novo (r3→r2 não pode virar r2→descartado)
  const migrado = parse({ version: 5, done: ["m01-fundamentos-r3"], valores: {} });
  assert.deepEqual([...migrado.done], ["m01-fundamentos-r2"]);
  assert.deepEqual([...parse(saved(migrado)).done], ["m01-fundamentos-r2"], "migração não se repete");
  assert.deepEqual([...parse(saved(st(["m01-fundamentos-r2"]))).done], ["m01-fundamentos-r2"], "marcação nova em Monolith First sobrevive");
  // 409 com edição durante o envio: desmarquei X, mandei, remarquei X; outra aba zerou antes — X fica marcado
  const { rebaseEnvio } = require("../lib/progresso.ts");
  assert.deepEqual(ids(rebaseEnvio(st(["X"]), st([]), st(["X"]), st([]))), ["X"]);
  // ...e o que foi enviado também é reaplicado: marquei a e mandei; marquei b durante o envio; outra aba marcou c
  assert.deepEqual(ids(rebaseEnvio(st(["a", "b"]), st(["a"]), st([]), st(["c"]))), ["a", "b", "c"]);
  // Pendência de aba fechada: só reaplica o que ainda está como na base dela (correção mais nova vence)
  const { recuperarPendencia } = require("../lib/progresso.ts");
  const rp = recuperarPendencia(st(["p"], { e: "pendente" }), st([], { e: "base" }), st(["q"], { e: "corrigido" }));
  assert.deepEqual(ids(rp), ["p", "q"]);
  assert.equal(rp.valores.e, "corrigido", "evidência corrigida depois vence a pendência velha");
  assert.equal(recuperarPendencia(st([], { e: "pendente" }), st([], { e: "base" }), st([], { e: "base" })).valores.e, "pendente");
  assert.deepEqual(ids(recuperarPendencia(st([]), st(["x"]), st([]))), [], "desmarcação já aplicada não volta");
  assert.deepEqual(ids(recuperarPendencia(st(["x"]), st([]), st([]))), ["x"]);
  // 409: o que esta sessão não tocou segue a nuvem; o que ela tocou insiste
  const { nuvemVenceForaDe } = require("../lib/progresso.ts");
  const nv = nuvemVenceForaDe(st([], { velha: "pendente", minha: "eu" }), st([], { velha: "base", minha: "base" }), st([], { velha: "corrigida", minha: "outro" }), new Set(), new Set(["minha"]));
  assert.deepEqual(nv.valores, { velha: "corrigida", minha: "eu" });
  // ...e no histórico: a pendência traz uma cópia velha do histórico, mas outra aba já importou um valor novo
  const legOf = v => ({ done: ["h"], valores: v });
  assert.equal(recuperarPendencia(st(["p"], {}, legOf({ e: "velho" })), st([], {}, legOf({ e: "velho" })), st([], {}, legOf({ e: "novo" }))).legacy.valores.e, "novo");
  // M10: prática antiga não conta para a nova; s4 novo só com os dois antigos
  assert.equal(migrarId("m10-modelos-linguagem-p"), null);
  assert.ok(!parse({ version: 5, done: ["m10-modelos-linguagem-s3"], valores: {} }).done.has("m10-modelos-linguagem-s4"));
  assert.ok(parse({ version: 5, done: ["m10-modelos-linguagem-s3", "m10-modelos-linguagem-s4"], valores: {} }).done.has("m10-modelos-linguagem-s4"));
  // Histórico em três vias: evidência legada de uma importação mais nova (nuvem) vence a cópia velha daqui
  const leg = (valores) => ({ done: [], valores });
  assert.equal(rebase(st([], {}, leg({ e: "antigo" })), st([], {}, leg({ e: "antigo" })), st([], {}, leg({ e: "novo" }))).legacy.valores.e, "novo");
  assert.equal(rebase(st([], {}, leg({ e: "editei" })), st([], {}, leg({ e: "antigo" })), st([], {}, leg({ e: "novo" }))).legacy.valores.e, "editei");
}
const { INICIO, SESSAO_MIN, SEMANA, inicioMes } = require("../lib/data/cronograma.ts");
const { assuntos, horasPratica } = require("../lib/data/trilha.ts");
const { laboratorios } = require("../lib/data/blocos.ts");
const { addDias, fmtDiaSemana } = require("../lib/datas.ts");

const T = id => tarefaById.get(id);
const marcar = (done, ids) => ids.forEach(id => idsParaMarcar(T(id), true, done).forEach(x => done.add(x)));

// Datas
assert.equal(inicioMes(1), "2026-11-30");
assert.equal(metaMes(1), "2026-12-29");
assert.equal(metaMes(36), "2029-11-29");
assert.equal(fmtDiaSemana(INICIO), "seg 30/11");
// Âncora no dia 30: fevereiro vira o último dia do mês (sem transbordar para março), inclusive em ano bissexto
assert.equal(inicioMes(4), "2027-02-28");
assert.equal(metaMes(3), "2027-02-27");
assert.equal(inicioMes(16), "2028-02-29");
assert.equal(inicioMes(5), "2027-03-30");
for (let m = 1; m < 36; m++) assert.equal(addDias(metaMes(m), 1), inicioMes(m + 1), `mês ${m} emenda no ${m + 1}`);

// Fila
assert.equal(new Set(TAREFAS.map(t => t.id)).size, TAREFAS.length);
assert.equal(new Set(TAREFAS.map(t => t.mes)).size, 36);
assert.ok(TAREFAS.every(t => t.minutos > 0 && t.minutos <= SESSAO_MIN + 10), "toda tarefa cabe numa parte de 30 min (com 10 de folga)");
assert.ok(TAREFAS.filter(t => t.sessao).every(t => t.minutos <= SESSAO_MIN));
for (const a of assuntos) assert.equal(TAREFAS.filter(t => t.baseId === a.pratica.id).reduce((s, t) => s + t.minutos, 0), horasPratica(a) * 60);

// Grade: segunda e terça são livres; a semana vai de quarta a domingo
assert.equal(diaDaSemana("2026-11-30"), undefined);
assert.equal(diaDaSemana("2026-12-01"), undefined);
assert.equal(proximoDiaDeEstudo("2026-11-29"), "2026-12-02");
assert.equal(diaDaSemana("2026-12-08"), undefined);
assert.equal(montarDia("2026-12-08", new Set(), {}), null);
assert.equal(proximoDiaDeEstudo("2026-12-07"), "2026-12-09");

const semana = ["2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]; // qua..dom
for (const d of semana) {
  const dia = diaDaSemana(d), partes = montarDia(d, new Set(), {});
  assert.equal(partes.length, dia.partes.length);
  const ids = partes.flat(); assert.equal(new Set(ids).size, ids.length, `${d}: tarefa repetida entre partes`);
  dia.partes.forEach((p, i) => {
    const xs = partes[i].map(T), min = xs.reduce((s, t) => s + t.minutos, 0);
    if (p.fonte === "fixo") return assert.equal(xs.length, 0);
    assert.ok(min <= p.horas * 60 + 10, `${d} parte ${i}: ${min} min numa parte de ${p.horas * 60}`);
    if (p.fonte === "teoria") assert.ok(xs.every(t => pilarDe(t) === p.pilar && (t.tipo === "leitura" || t.tipo === "estudo")), `${d}: teoria fora do pilar`);
    if (p.fonte === "tudo") assert.ok(xs.every(t => pilarDe(t) === p.pilar || (p.pilar === "ingles" && t.tipo === "leitura")), `${d}: parte "tudo" fora do pilar`);
    assert.ok(xs.every(t => t.tipo !== "pratica"), `${d}: prática antes da teoria`);
  });
}
assert.ok(montarDia("2026-12-02", new Set(), {})[0].length > 0, "quarta tem tarefa de IA");
assert.ok(montarDia("2026-12-04", new Set(), {})[0].map(T).every(t => pilarDe(t) === "ia") && montarDia("2026-12-04", new Set(), {})[0].length > 0, "sexta tem teoria de IA");
const sab = montarDia("2026-12-05", new Set(), {}).map(ids => ids.map(T));
assert.ok(sab[0].length > 0 && sab[0].every(t => pilarDe(t) === "arquitetura"), "sábado tem teoria de arquitetura");
assert.ok(sab[1].length > 0 && sab[1].every(t => t.tipo === "lab"), "sábado tem laboratório");

// Dia perdido: a quarta seguinte começa do mesmo lugar
assert.deepEqual(montarDia("2026-12-09", new Set(), {}), montarDia("2026-12-02", new Set(), {}));
const done = new Set(); marcar(done, montarDia("2026-12-02", new Set(), {})[0]);
const depois = montarDia("2026-12-09", done, {})[0];
assert.ok(depois.length > 0 && depois.every(id => !done.has(id)), "dia feito avança a fila");

// Prática liberada quando a teoria do assunto acaba
const ia = assuntos.find(a => a.mes === 1 && a.pilar === "ia");
const teoriaIa = TAREFAS.filter(t => t.assuntoId === ia.id && t.tipo !== "pratica").map(t => t.id);
const comTeoria = new Set(); marcar(comTeoria, teoriaIa);
const sexta = montarDia("2026-12-04", comTeoria, {}), pIa = SEMANA.find(d => d.dow === 5).partes.findIndex(p => p.fonte === "pratica");
assert.ok(sexta[pIa].map(T).some(t => t.tipo === "pratica" && t.assuntoId === ia.id), "prática de IA aparece na sexta");
assert.ok(sexta[pIa].map(T).reduce((s, t) => s + t.minutos, 0) <= 40, "prática de 1h vira sessões na parte de 30 min");

// Sessões: a última marca a prática original; desmarcar desfaz
const longa = assuntos.find(a => horasPratica(a) * 60 > SESSAO_MIN * 2); // prática de inglês (2h) vira sessões
const sessoes = TAREFAS.filter(t => t.baseId === longa.pratica.id);
assert.ok(sessoes.length > 1);
// A conclusão do item é derivada (efetivo): marcar sessão grava só a sessão; com todas marcadas, em qualquer ordem
// ou em abas diferentes, o item conta como concluído no mapa também.
const { efetivo } = require("../lib/data/agenda.ts");
const s = new Set(); sessoes.slice(0, -1).forEach(t => idsParaMarcar(t, true, s).forEach(x => s.add(x)));
assert.ok(!efetivo(s).has(sessoes[0].baseId));
idsParaMarcar(sessoes.at(-1), true, s).forEach(x => s.add(x));
assert.ok(!s.has(sessoes[0].baseId), "o item não é gravado, é derivado");
assert.ok(efetivo(s).has(sessoes[0].baseId), "todas as sessões concluem o item");
// Marcar só a última sessão não dá as anteriores como feitas (nem libera a próxima atividade do lab)
const so = new Set(); idsParaMarcar(sessoes.at(-1), true, so).forEach(x => so.add(x));
assert.ok(!efetivo(so).has(sessoes[0].baseId) && !feita(sessoes[0], efetivo(so), {}), "sessão 3 de 3 sozinha não conclui o item");
// Desmarcar uma sessão apaga só ela (e o item, se marcado inteiro); desmarcar o item pelo mapa apaga também as sessões
const { paraDesmarcar } = require("../lib/data/agenda.ts");
assert.deepEqual(paraDesmarcar(idsParaMarcar(sessoes[0], false)).sort(), [sessoes[0].id, sessoes[0].baseId].sort(), "desmarcar sessão não apaga as outras");
assert.deepEqual(paraDesmarcar([sessoes[0].baseId]).sort(), [sessoes[0].baseId, ...sessoes.map(t => t.id)].sort());
// Desmarcar uma sessão desfaz a conclusão (inclusive a de um item marcado inteiro no mapa)
idsParaMarcar(sessoes.at(-1), false, s).forEach(x => s.delete(x));
assert.ok(!efetivo(s).has(sessoes[0].baseId) && !feita(sessoes.at(-1), efetivo(s), {}));
assert.ok(sessoes.every(t => feita(t, efetivo(new Set([t.baseId])), {})), "item marcado inteiro no mapa conclui as sessões");
// Evidência conta só pelos campos: uma marcação gravada (de versão antiga) não libera o próximo lab
const evid = TAREFAS.find(t => t.tipo === "evidencia");
assert.ok(!feita(evid, efetivo(new Set([evid.id])), {}), "marcação gravada de evidência é ignorada");

// Evidência conta pelos valores preenchidos
const evidencia = TAREFAS.find(t => t.tipo === "evidencia");
assert.ok(feita(evidencia, new Set(), Object.fromEntries(laboratorios[0].evidencias.map(e => [e.id, "ok"]))));

// Adiantar não repete o que já está no dia
const hoje = montarDia("2026-12-02", new Set(), {}).flat();
const prox = proximaTarefa(new Set(), {}, new Set(hoje)); assert.ok(prox && !hoje.includes(prox.id));

// Previsão: antes do início conta a partir do início; um dia depois não adianta; tudo feito = null
const p1 = previsaoMes(1, new Set(), {}, INICIO);
assert.equal(previsaoMes(1, new Set(), {}, "2026-11-29"), p1);
assert.ok(previsaoMes(1, new Set(), {}, addDias(INICIO, 7)) >= p1);
const completo = new Set(TAREFAS.map(t => t.baseId));
assert.equal(previsaoMes(1, completo, {}, INICIO), null);
assert.equal(pendentes(completo, {}).length, 0);
assert.deepEqual(montarDia("2026-12-02", completo, {}), [[]]);

console.log(`Agenda OK. Mês 1 previsto para ${p1} (meta ${metaMes(1)}).`);
for (const d of semana) console.log(fmtDiaSemana(d), JSON.stringify(montarDia(d, new Set(), {}).map(ids => ids.map(id => `${T(id).texto.slice(0, 60)}${T(id).sessao ? ` s${T(id).sessao.join("/")}` : ""} (${T(id).minutos})`))));

// Projeção: cada tarefa aparece em um único dia, sem repetir, e o primeiro dia bate com o montarDia
const { projetarDias } = require("../lib/data/agenda.ts");
const proj = projetarDias("2026-11-30", "2027-01-31", new Set(), {});
const todas = [...proj.values()].flat(2);
assert.equal(new Set(todas).size, todas.length, "projeção repete tarefa");
assert.deepEqual(proj.get("2026-12-02"), montarDia("2026-12-02", new Set(), {}));
assert.ok(!proj.has("2026-11-30") && !proj.has("2026-12-01"), "a primeira segunda e terça são livres");
assert.ok(!proj.has("2026-12-07") && !proj.has("2026-12-08"), "segunda e terça seguintes livres");
console.log("Projeção OK:", proj.size, "dias de estudo até 31/01.");
// Projeção do plano inteiro: todas as tarefas cabem, nenhuma repete, nenhuma parte estoura,
// o laboratório anda em ordem e as evidências só vêm depois da última atividade.
const plano = projetarDias(INICIO, "2031-12-31", new Set(), {});
const dia = new Map(); for (const [d, partes] of plano) partes.flat().forEach(id => dia.set(id, d));
assert.equal(dia.size, TAREFAS.length, "alguma tarefa nunca foi agendada");
for (const [d, partes] of plano) diaDaSemana(d).partes.forEach((p, i) => { const min = partes[i].reduce((s, id) => s + T(id).minutos, 0); assert.ok(min <= p.horas * 60 + 10, `${d} parte ${i}: ${min} min`); });
for (const lab of laboratorios) {
  const ativ = TAREFAS.filter(t => t.mes === lab.mes && t.tipo === "lab");
  ativ.slice(1).forEach((t, i) => assert.ok(dia.get(t.id) >= dia.get(ativ[i].id), `lab M${lab.mes}: ${t.id} antes de ${ativ[i].id}`));
  const ev = TAREFAS.find(t => t.mes === lab.mes && t.tipo === "evidencia");
  assert.ok(dia.get(ev.id) > dia.get(ativ.at(-1).id), `lab M${lab.mes}: evidência antes da última atividade`);
  // A mesma PoC evolui: o lab do mês só começa depois das atividades do lab anterior
  const anterior = TAREFAS.filter(t => t.mes === lab.mes - 1 && t.tipo === "lab");
  if (anterior.length) assert.ok(dia.get(ativ[0].id) > dia.get(anterior.at(-1).id), `lab M${lab.mes} começou antes de terminar o M${lab.mes - 1}`);
  // Dependências explícitas: o assunto inteiro (teoria e prática) vem antes da atividade
  for (const a of lab.atividades) for (const dep of a.depende ?? []) {
    const doAssunto = TAREFAS.filter(t => t.assuntoId === dep);
    assert.ok(doAssunto.length, `${a.id} depende de ${dep}, que não existe na trilha`);
    const primeira = TAREFAS.filter(t => t.baseId === a.id).map(t => dia.get(t.id)).sort()[0];
    assert.ok(doAssunto.every(t => dia.get(t.id) < primeira), `${a.id} começou antes de terminar ${dep}`);
  }
}
// A previsão respeita a lista congelada de hoje: com a lista de hoje vazia, nunca fecha antes
const listaHoje = montarDia("2026-12-02", new Set(), {}).flat();
assert.ok(previsaoMes(1, new Set(), {}, "2026-12-02", []) >= previsaoMes(1, new Set(), {}, "2026-12-02", listaHoje), "previsão com hoje vazio não pode adiantar");
// Blocos preenchidos fora do tipo/pilar ficam sinalizados na tela; aqui só mede quantos são
const fora = [...plano].reduce((n, [d, partes]) => n + partes.reduce((m, ids, i) => m + ids.filter(id => !naParte(T(id), diaDaSemana(d).partes[i])).length, 0), 0);
console.log(`Tarefas em bloco de outro tipo ou pilar (sinalizadas na tela): ${fora} de ${TAREFAS.length}.`);
// Carreira e mudança nunca adiantam: nada antes do início do mês da tarefa no calendário
for (const t of TAREFAS.filter(deCalendario)) assert.ok(dia.get(t.id) >= inicioMes(t.mes), `${t.id} adiantou para ${dia.get(t.id)} (mês começa ${inicioMes(t.mes)})`);
assert.ok(TAREFAS.some(t => !deCalendario(t) && dia.get(t.id) < inicioMes(t.mes)), "estudo técnico continua podendo adiantar");
const fimPlano = [...dia.values()].sort().at(-1);
console.log(`Plano inteiro: ${TAREFAS.length} tarefas, última em ${fimPlano} (meta ${metaMes(36)}).`);
for (const m of [1, 6, 12, 18, 24, 30, 36]) { const ult = TAREFAS.filter(t => t.mes === m).map(t => dia.get(t.id)).sort().at(-1); console.log(`  M${m}: fecha em ${ult} (meta ${metaMes(m)})`); }
for (const d of ["2026-12-09", "2026-12-10", "2026-12-11"]) console.log(fmtDiaSemana(d), JSON.stringify(proj.get(d).map(ids => ids.map(id => T(id).texto.slice(0, 50)))));
