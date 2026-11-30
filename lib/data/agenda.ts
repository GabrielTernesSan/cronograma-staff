import type { Valores } from "../useProgress";
import { addDias, paraData } from "../datas";
import type { Pilar } from "../types";
import { laboratorios } from "./blocos";
import { diaDeEstudo, fimMes, inicioMes, INICIO, SESSAO_MIN, type DiaSemana, type Parte } from "./cronograma";
import { assuntos, assuntosDoMes, horasPratica, MIN_LEITURA } from "./trilha";

// Fila única com todas as tarefas dos 36 meses, na ordem em que devem ser feitas.
// Reaproveita os IDs da trilha e dos laboratórios: marcar aqui marca no mapa e vice-versa.
export type TipoTarefa = "leitura" | "estudo" | "pratica" | "lab" | "evidencia";
export type Tarefa = {
  id: string; baseId: string; ultima: boolean; sessao?: [number, number];
  mes: number; assuntoId?: string; texto: string; minutos: number; tipo: TipoTarefa; url?: string;
};
type Base = Omit<Tarefa, "id" | "baseId" | "ultima" | "sessao">;

// Tarefa de mais de 40 min vira sessões de até 30 min (id~s1, id~s2...), para caber nas partes de 30 min da grade;
// até 40 min fica inteira (a montagem tolera 10 min além da parte). A última sessão também marca o id original.
const fatiar = (baseId: string, b: Base): Tarefa[] => {
  const n = b.minutos <= SESSAO_MIN + 10 ? 1 : Math.ceil(b.minutos / SESSAO_MIN);
  if (n === 1) return [{ ...b, id: baseId, baseId, ultima: true }];
  const minutos = Math.floor(b.minutos / n);
  return Array.from({ length: n }, (_, i) => ({ ...b, minutos: minutos + (i < b.minutos % n ? 1 : 0), id: `${baseId}~s${i + 1}`, baseId, ultima: i === n - 1, sessao: [i + 1, n] as [number, number] }));
};

const doMes = (mes: number): Tarefa[] => {
  const xs = assuntosDoMes(mes), lab = laboratorios[mes - 1];
  const teoria = xs.flatMap(x => [
    ...x.leituras.map(l => fatiar(l.id, { mes, assuntoId: x.id, tipo: "leitura", texto: `Ler: ${l.titulo} (${l.fonte})`, minutos: MIN_LEITURA[l.tipo], url: l.url })),
    ...x.subtopicos.map(s => fatiar(s.id, { mes, assuntoId: x.id, tipo: "estudo", texto: `Estudar e explicar em voz alta, sem consultar: ${s.texto}`, minutos: 20 })),
  ]).flat();
  const pratica = xs.flatMap(x => fatiar(x.pratica.id, { mes, assuntoId: x.id, tipo: "pratica", texto: `Prática: ${x.pratica.texto}`, minutos: horasPratica(x) * 60 }));
  const atividades = lab ? lab.atividades.flatMap(a => fatiar(a.id, { mes, tipo: "lab", texto: `Laboratório M${String(mes).padStart(2, "0")}: ${a.texto}`, minutos: 80 })) : [];
  const evid = lab ? [{ id: `${lab.id}-evid`, baseId: `${lab.id}-evid`, ultima: true, mes, tipo: "evidencia" as const, texto: `Registrar as evidências do laboratório M${String(mes).padStart(2, "0")} (abrir o mês e preencher)`, minutos: 20 }] : [];
  return [...teoria, ...pratica, ...atividades, ...evid];
};

export const TAREFAS: Tarefa[] = Array.from({ length: 36 }, (_, i) => doMes(i + 1)).flat();
export const tarefaById = new Map(TAREFAS.map(t => [t.id, t]));
export const assuntoById = new Map(assuntos.map(x => [x.id, x]));
export const pilarDe = (t: Tarefa): Pilar | undefined => t.assuntoId ? assuntoById.get(t.assuntoId)?.pilar : undefined;
const teoriaDe = new Map<string, Tarefa[]>();
TAREFAS.forEach(t => { if (t.assuntoId && (t.tipo === "leitura" || t.tipo === "estudo")) teoriaDe.set(t.assuntoId, [...(teoriaDe.get(t.assuntoId) ?? []), t]); });

export const feita = (t: Tarefa, done: Set<string>, valores: Valores) => {
  if (done.has(t.id) || done.has(t.baseId)) return true;
  if (t.tipo !== "evidencia") return false;
  const ev = laboratorios[t.mes - 1]?.evidencias ?? [];
  return ev.length > 0 && ev.every(e => e.id in valores);
};
const sessoesDe = new Map<string, Tarefa[]>();
TAREFAS.forEach(t => { if (t.sessao) sessoesDe.set(t.baseId, [...(sessoesDe.get(t.baseId) ?? []), t]); });
const EVIDENCIAS = new Set(TAREFAS.filter(t => t.tipo === "evidencia").map(t => t.id));
/** IDs das sessões de um item (vazio se ele não é fatiado). */
export const sessoesDoItem = (id: string) => (sessoesDe.get(id) ?? []).map(t => t.id);
/**
 * O que apagar ao desmarcar. Item desmarcado pelo mapa leva junto as sessões (senão voltaria a contar por derivação);
 * desmarcar uma sessão (que vem com o id do item) apaga só ela e o item, sem mexer nas outras sessões.
 */
export const paraDesmarcar = (ids: string[]) => ids.flatMap(id => { const ss = sessoesDoItem(id); return ss.some(x => ids.includes(x)) ? [id] : [id, ...ss]; });

/**
 * Progresso efetivo a partir do que está gravado. Só se grava o que a pessoa fez; o resto é derivado aqui, igual para mapa e agenda:
 * - item fatiado conta como concluído quando todas as sessões estão marcadas (inclusive se marcadas em abas diferentes);
 * - a tarefa "registrar evidências" conta só pelos campos preenchidos, nunca por uma marcação gravada (de versões antigas).
 */
export const efetivo = (gravado: Set<string>): Set<string> => {
  const done = new Set([...gravado].filter(id => !EVIDENCIAS.has(id)));
  sessoesDe.forEach((xs, baseId) => { if (xs.every(x => done.has(x.id))) done.add(baseId); });
  return done;
};
/**
 * IDs a gravar ao marcar/desmarcar uma tarefa. Marcar uma sessão grava só a sessão (o item conclui por derivação quando todas estiverem marcadas).
 * Desmarcar uma sessão desfaz também o item, caso ele tenha sido marcado inteiro no mapa.
 */
export const idsParaMarcar = (t: Tarefa, valor: boolean, _done?: Set<string>) => valor ? [t.id] : [...new Set([t.id, t.baseId])];

export const pendentes = (done: Set<string>, valores: Valores) => TAREFAS.filter(t => !feita(t, done, valores));

/* ───────── Dia de estudo: a grade de qua a dom define quanto tempo e de qual pilar ───────── */

export const diaDaSemana = (iso: string): DiaSemana | undefined => diaDeEstudo(iso);
/** Primeiro dia com estudo a partir de iso (nunca antes do início do plano). */
export const proximoDiaDeEstudo = (iso: string) => { let d = iso < INICIO ? INICIO : iso; while (!diaDaSemana(d)) d = addDias(d, 1); return d; };

const ehTeoria = (t: Tarefa) => t.tipo === "leitura" || t.tipo === "estudo";
const ehLab = (t: Tarefa) => t.tipo === "lab" || t.tipo === "evidencia";
// Laboratório anda em ordem: cada atividade espera a anterior, e o registro de evidências espera todas.
const labDoMes = new Map<number, Tarefa[]>();
TAREFAS.forEach(t => { if (t.tipo === "lab") labDoMes.set(t.mes, [...(labDoMes.get(t.mes) ?? []), t]); });
// Os labs evoluem a mesma PoC: a 1ª atividade do mês espera as atividades do lab anterior.
// Uma atividade com `depende` espera também esses assuntos inteiros (teoria e prática), ex.: Terraform antes de recriar o sandbox.
const tarefasDoAssunto = new Map<string, Tarefa[]>();
TAREFAS.forEach(t => { if (t.assuntoId) tarefasDoAssunto.set(t.assuntoId, [...(tarefasDoAssunto.get(t.assuntoId) ?? []), t]); });
const dependeDe = new Map(laboratorios.flatMap(l => l.atividades.filter(a => a.depende?.length).map(a => [a.id, a.depende!] as const)));
export const requisitosDoLab = (t: Tarefa): Tarefa[] => {
  const xs = labDoMes.get(t.mes) ?? [];
  if (t.tipo === "evidencia") return xs;
  const i = xs.findIndex(x => x.baseId === t.baseId);
  // Inclui o registro de evidências do lab anterior: o texto dos labs pede as evidências anteriores prontas.
  const doAnterior = xs[i]?.baseId === xs[0]?.baseId ? [...(labDoMes.get(t.mes - 1) ?? []), ...TAREFAS.filter(x => x.mes === t.mes - 1 && x.tipo === "evidencia")] : [];
  return [...xs.slice(0, i), ...doAnterior, ...(dependeDe.get(t.baseId) ?? []).flatMap(id => tarefasDoAssunto.get(id) ?? [])];
};
// Prática só depois de terminar a teoria do mesmo assunto.
const pronta = (t: Tarefa, done: Set<string>, valores: Valores) => {
  if (t.tipo === "lab" || t.tipo === "evidencia") return requisitosDoLab(t).every(x => feita(x, done, valores));
  return t.tipo !== "pratica" || !t.assuntoId || (teoriaDe.get(t.assuntoId) ?? []).every(x => feita(x, done, valores));
};

/**
 * A tarefa é do que a parte promete? Teoria e prática do mesmo pilar se revezam sem aviso;
 * outro pilar (ou algo que não é laboratório no bloco do lab) entrou para o horário não ficar vazio, e a tela avisa.
 */
export const naParte = (t: Tarefa, p: Parte) => {
  switch (p.fonte) {
    case "teoria": case "pratica": return pilarDe(t) === p.pilar;
    case "lab": return ehLab(t);
    case "tudo": return pilarDe(t) === p.pilar || (p.pilar === "ingles" && t.tipo === "leitura");
    default: return true;
  }
};

// Em ordem de preferência: se a primeira lista estiver vazia, a parte usa a seguinte (o horário nunca fica vazio à toa).
const filtros = (p: Parte): ((t: Tarefa) => boolean)[] => {
  const doPilar = (t: Tarefa) => pilarDe(t) === p.pilar;
  const lab = ehLab; // a prática de arquitetura tem parte própria na quinta
  switch (p.fonte) {
    case "teoria": return [t => doPilar(t) && ehTeoria(t), t => doPilar(t), lab, () => true];
    case "pratica": return [t => doPilar(t) && t.tipo === "pratica", t => doPilar(t), lab, () => true];
    case "lab": return [lab, () => true];
    // Inglês sem assunto próprio vira "ler uma leitura da trilha e resumir em inglês" (o texto da parte);
    // carreira sem tarefa fica com o texto da parte (portfólio, LinkedIn, documentos).
    case "tudo": return p.pilar === "ingles" ? [doPilar, t => t.tipo === "leitura"] : [doPilar];
    case "fixo": return [];
  }
};

// Enche a parte na ordem da fila; se a próxima não cabe, procura adiante uma que caiba no que sobrou
// (ex.: 1h = leitura de 40 min + estudo de 20 min), em vez de deixar o resto do horário vazio.
const encher = (xs: Tarefa[], minutos: number) => {
  const out: Tarefa[] = []; let soma = 0;
  for (const t of xs) {
    if (soma >= minutos - 10) break;
    if (out.length && soma + t.minutos > minutos + 10) continue;
    out.push(t); soma += t.minutos;
  }
  return out;
};

// Estudo técnico pode adiantar; carreira e mudança dependem do mundo real (vaga, contrato, visto, mudança)
// e não entram antes do mês delas no calendário. Vale para assuntos de carreira e para labs só de carreira/inglês.
const LAB_DE_VIDA = new Set(laboratorios.filter(l => l.pilares.every(p => p === "carreira" || p === "ingles")).map(l => l.mes));
export const deCalendario = (t: Tarefa) => pilarDe(t) === "carreira" || (!t.assuntoId && LAB_DE_VIDA.has(t.mes));
const liberada = (t: Tarefa, iso?: string) => !iso || !deCalendario(t) || iso >= inicioMes(t.mes);

/**
 * Tarefas de cada parte do dia (uma lista de ids por parte), ou null em dia livre.
 * Sempre parte do que está pendente agora: dia perdido não gera atraso, só empurra a fila.
 * Só pega tarefas até um mês à frente do mês mais atrasado, para os pilares não dispararem.
 */
export const montarDia = (iso: string, done: Set<string>, valores: Valores): string[][] | null => {
  const d = diaDaSemana(iso); if (!d) return null;
  const todas = pendentes(done, valores);
  const teto = (todas[0]?.mes ?? 36) + 1;
  const pend = todas.filter(t => t.mes <= teto && liberada(t, iso) && pronta(t, done, valores));
  const usadas = new Set<string>();
  return d.partes.map(p => {
    const livres = pend.filter(t => t.mes <= teto && !usadas.has(t.id));
    const xs = filtros(p).map(f => livres.filter(f)).find(l => l.length) ?? [];
    const escolhidas = encher(xs, p.horas * 60); escolhidas.forEach(t => usadas.add(t.id));
    return escolhidas.map(t => t.id);
  });
};

/**
 * Distribui a fila pelos dias de estudo de `de` até `ate`, supondo que cada dia é cumprido.
 * É só previsão: se um dia não for feito, tudo anda um dia de estudo para a frente.
 */
export const projetarDias = (de: string, ate: string, done: Set<string>, valores: Valores) => {
  const sim = new Set(done); const out = new Map<string, string[][]>();
  for (let d = de < INICIO ? INICIO : de; d <= ate; d = addDias(d, 1)) {
    const partes = montarDia(d, sim, valores); if (!partes) continue;
    out.set(d, partes);
    partes.flat().forEach(id => { const t = tarefaById.get(id); if (t) idsParaMarcar(t, true, sim).forEach(x => sim.add(x)); });
  }
  return out;
};

/** Próxima pendente fora da lista de hoje, para o botão "adiantar". */
export const proximaTarefa = (done: Set<string>, valores: Valores, excluir: Set<string>, iso?: string) =>
  pendentes(done, valores).find(t => !excluir.has(t.id) && pronta(t, done, valores) && liberada(t, iso));

/**
 * Data em que o mês fecha se cada dia de estudo for cumprido; null se já fechou.
 * Usa a mesma montagem do painel Hoje (com sessões, ordem do laboratório e partes por pilar), não só a soma de minutos.
 * listaDeHoje: a lista congelada do painel Hoje; o dia de hoje conta só com ela, como o painel mostra, sem remontar.
 */
export const previsaoMes = (mes: number, done: Set<string>, valores: Valores, hoje: string, listaDeHoje?: string[]) => {
  // Fecha quando as tarefas do próprio mês acabam (pendências de meses anteriores não seguram a data deste).
  const doMes = TAREFAS.filter(t => t.mes === mes);
  const falta = (s: Set<string>) => doMes.some(t => !feita(t, s, valores));
  if (!falta(done)) return null;
  const sim = new Set(done);
  for (let d = hoje < INICIO ? INICIO : hoje, i = 0; i < 3000; d = addDias(d, 1), i++) {
    const partes = d === hoje && listaDeHoje ? [listaDeHoje] : montarDia(d, sim, valores); if (!partes) continue;
    partes.flat().forEach(id => { const t = tarefaById.get(id); if (t) idsParaMarcar(t, true, sim).forEach(x => sim.add(x)); });
    if (!falta(sim)) return d;
  }
  return null;
};
export const metaMes = fimMes;
