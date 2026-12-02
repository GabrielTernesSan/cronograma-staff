const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, filename);


const { TAREFAS, atividadeDeIngles, tarefaById, idsParaMarcar, montarDia, metaMes, previsaoCursos, previsaoMes, proximaTarefa, feita, rotuloDaParte, diaDaSemana } = require("../lib/data/agenda.ts");
const { INICIO, SEMANA, inicioMes, FIM_ATIVO, FIM_RESERVA, emReserva } = require("../lib/data/cronograma.ts");
const { addDias, paraData } = require("../lib/datas.ts");
const { plano } = require("../lib/data/plano.ts");
const { MODULOS, urlDe } = require("../lib/data/cursos.ts");
const { assuntos, obrigatorias } = require("../lib/data/trilha.ts");
const { atrasados, montarResgate } = require("../lib/atrasos.ts");
assert.equal(INICIO, "2026-11-30");
assert.equal(metaMes(12), "2027-10-31");
assert.equal(plano.length, 36);
assert.equal(plano.flatMap(x => x[3]).length, 144);
assert.equal(SEMANA.reduce((n,d) => n+d.horas,0), 9);
assert.equal(new Set(TAREFAS.map(t => t.id)).size,TAREFAS.length);
assert.equal(FIM_RESERVA, addDias(FIM_ATIVO, 28));
assert.ok(emReserva(addDias(FIM_ATIVO, 1)) && emReserva(FIM_RESERVA));
assert.ok(!emReserva(FIM_ATIVO) && !emReserva(addDias(FIM_RESERVA, 1)));
assert.ok(MODULOS.every(m => m.formacao === "alura" ? new URL(urlDe(m)).hostname === "www.alura.com.br" : !new URL(urlDe(m)).hostname.endsWith("alura.com.br")));
assert.ok(assuntos.flatMap(obrigatorias).every(fonte => TAREFAS.some(t => t.baseId === fonte.id)), "toda fonte obrigatória tem sessões na fila");
for(let m=1;m<=36;m++) {
 assert.equal(TAREFAS.filter(t=>t.mes===m).reduce((n,t)=>n+t.minutos,0),1920);
 if(m<36) assert.equal(inicioMes(m+1),addDias(metaMes(m),m % 12 === 0 ? 29 : 1));
}
const done=new Set(), valores={};
const primeira=montarDia("2026-12-02",done,valores);
assert.deepEqual(primeira,montarDia("2026-12-09",done,valores));
const primeiraAtividadeDeIngles = atividadeDeIngles(tarefaById.get(primeira[0][0]));
assert.match(primeiraAtividadeDeIngles.titulo, /Ciclo 1 · Semana 1/);
assert.match(primeiraAtividadeDeIngles.instrucao, /README.*três cenários de aceite/);
assert.match(atividadeDeIngles(tarefaById.get("plano12-fonte-2-reforco")).titulo, /Semana 2/);
assert.match(atividadeDeIngles(tarefaById.get("plano12-lab-1-s4~s1")).instrucao, /ADR.*monólito modular/);
assert.match(atividadeDeIngles(TAREFAS.find(t => t.baseId === "plano12-fonte-5")).titulo, /Ciclo 2 · Semana 1/);
assert.equal(atividadeDeIngles(), undefined);
// M1 abre com um par: o artigo principal (60 min) e o reforço (30 min) somam a 1h30 de uma parte.
assert.deepEqual(montarDia("2026-12-04",done,valores).flat(), ["plano12-fonte-1", "plano12-fonte-1-reforco"]);
assert.deepEqual(montarDia("2026-12-02",done,valores)[0], ["plano12-fonte-1"], "quarta: 1h do artigo principal");
assert.deepEqual(montarDia("2026-12-03",new Set(["plano12-fonte-1"]),valores)[0], ["plano12-fonte-1-reforco"], "quinta: 30 min de reforço");
assert.ok(MODULOS.every(m => m.formacao !== "fidelis" || new URL(urlDe(m)).hostname === "fidelissauro.dev"));
assert.equal(rotuloDaParte("Construção da entrega", TAREFAS.slice(0, 2)), "Estudo dirigido");
const sex = "2026-12-04";
const resgate = montarResgate([{ iso: sex, data: paraData(sex), seg: paraData(INICIO), dia: diaDaSemana(sex), partes: [0] }], {}, done, valores, []);
assert.deepEqual(resgate[sex].flat(), TAREFAS.slice(0, 2).map(t => t.id), "resgate pode retomar a próxima fonte");
assert.ok(primeira.flat().every(id=>tarefaById.get(id).mes===1));
for(const id of primeira.flat()) for(const x of idsParaMarcar(tarefaById.get(id),true))done.add(x);
assert.notDeepEqual(montarDia("2026-12-09",done,valores),primeira);
assert.ok(TAREFAS.every(t=>t.id.startsWith("plano12-")));
const primeiraFonte = TAREFAS.filter(t => t.baseId === TAREFAS.find(x => x.sessao).baseId);
const marcouUltima = new Set(idsParaMarcar(primeiraFonte.at(-1), true));
assert.ok(!feita(primeiraFonte[0], marcouUltima, {}), "marcar a última sessão sozinha não conclui as anteriores");
const simulacao = new Set();
let ultimoEstudo;
let fimAno1;
for (let dia = INICIO; dia <= FIM_ATIVO; dia = addDias(dia, 1)) {
  if (dia === addDias(metaMes(12), 1)) fimAno1 = new Set(simulacao);
  for (const id of montarDia(dia, simulacao, {})?.flat() ?? []) {
    const tarefa = tarefaById.get(id);
    if (tarefa.curso) ultimoEstudo = dia;
    for (const marcado of idsParaMarcar(tarefa, true)) simulacao.add(marcado);
  }
}
assert.ok(TAREFAS.every(t => simulacao.has(t.id)), "144 semanas devem bastar sem pular sessões");
assert.ok(TAREFAS.filter(t => t.mes <= 12).every(t => fimAno1.has(t.id)), "ano 1 cabe em 48 semanas");
const reserva1 = addDias(metaMes(12), 3);
assert.ok(emReserva(reserva1));
assert.deepEqual(montarDia(reserva1, fimAno1, {}).flat(), [], "próximo ano não começa na reserva");
assert.equal(proximaTarefa(fimAno1, {}, new Set(), reserva1), undefined, "adiantar também respeita o começo do próximo ano");
const atrasadoAno1 = new Set(fimAno1);
const pendenteAno1 = TAREFAS.find(t => t.mes === 12 && t.tipo === "evidencia");
atrasadoAno1.delete(pendenteAno1.id);
assert.ok(montarDia(reserva1, atrasadoAno1, {}).flat().includes(pendenteAno1.id), "reserva retoma pendência do ano anterior");
assert.ok(montarDia(inicioMes(13), fimAno1, {}) === null, "primeira segunda do ano é livre");
assert.ok(montarDia(addDias(inicioMes(13), 2), fimAno1, {}).flat().every(id => tarefaById.get(id).mes === 13));
assert.equal(proximaTarefa(fimAno1, {}, new Set(), inicioMes(13)).mes, 13);
assert.equal(previsaoCursos(new Set(), {}, INICIO), ultimoEstudo, "a previsão do último estudo deve usar a sequência da agenda");
assert.ok(emReserva(previsaoMes(12, new Set(), {}, addDias(INICIO, 7))), "uma semana perdida cabe na reserva");
assert.equal(previsaoMes(12, done, {}, "2026-12-04"), "2027-11-04", "perder 90 minutos na quinta não deve acumular atrasos a cada ciclo");
assert.ok(atrasados(paraData(addDias(reserva1, 2)), atrasadoAno1, {}).dias.every(d => !emReserva(d.iso)), "dias na reserva não viram atrasados mesmo com pendências");
console.log("Agenda: 36 ciclos, 144 semanas e reservas anuais verificadas.");
