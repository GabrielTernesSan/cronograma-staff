import type { Valores } from "../useProgress";
import { addDias, hojeIso } from "../datas";
import type { Pilar, TipoLeitura } from "../types";
import { laboratorios } from "./blocos";
import { diaDeEstudo, DURACAO_MESES, fimMes, inicioAnoDoCiclo, INICIO, SESSAO_MIN, type DiaSemana } from "./cronograma";
import { MODULOS, type Modulo } from "./cursos";
import { plano } from "./plano";
import { assuntos, assuntosDoMes, minLeitura, obrigatorias } from "./trilha";

// Fila única com todas as tarefas dos 36 meses, na ordem em que devem ser feitas.
// Reaproveita os IDs da trilha e dos laboratórios: marcar aqui marca no mapa e vice-versa.
export type TipoTarefa = "leitura" | "pratica" | "lab" | "evidencia";
export type Tarefa = {
  id: string; baseId: string; ultima: boolean; sessao?: [number, number];
  mes: number; assuntoId?: string; texto: string; minutos: number; tipo: TipoTarefa; url?: string;
  // Módulo de curso (Fidelis, Branas, Alura ou documentação): vem da fila de cursos e ocupa as partes com fonte "curso".
  curso?: boolean;
  // Para a interface: título sem o prefixo do texto, de onde vem e o formato da leitura.
  titulo?: string; fonte?: string; formato?: TipoLeitura;
};
type Base = Omit<Tarefa, "id" | "baseId" | "ultima" | "sessao">;

// Tarefa de mais de 1h vira sessões de ~30 min (id~s1, id~s2...); até 1h fica inteira.
// A última sessão também marca o id original.
const fatiar = (baseId: string, b: Base): Tarefa[] => {
  const n = b.minutos <= 60 ? 1 : Math.ceil(b.minutos / SESSAO_MIN);
  if (n === 1) return [{ ...b, id: baseId, baseId, ultima: true }];
  const minutos = Math.floor(b.minutos / n);
  return Array.from({ length: n }, (_, i) => ({ ...b, minutos: minutos + (i < b.minutos % n ? 1 : 0), id: `${baseId}~s${i + 1}`, baseId, ultima: i === n - 1, sessao: [i + 1, n] as [number, number] }));
};

// Semana do plano de cada módulo de curso: as fontes da semana vêm antes da atividade dela.
const semanaDoModulo = new Map(MODULOS.map(m => [m.id, m.semana]));
const doMes = (mes: number): Tarefa[] => {
  const xs = assuntosDoMes(mes), lab = laboratorios[mes - 1];
  const teoria = xs.flatMap(x => [
    // Leitura opcional (aprofundamento) não entra na fila nem segura a prática.
    ...obrigatorias(x).map(l => fatiar(l.id, { mes, assuntoId: x.id, tipo: "leitura", texto: `${l.tipo === "vídeo" ? "Assistir" : "Ler"}: ${l.titulo} (${l.fonte})`, minutos: minLeitura(l), url: l.url, titulo: l.titulo, fonte: l.fonte, formato: l.tipo, ...(l.curso ? { curso: true } : {}) })),
  ]).flat();
  const atividades = lab ? lab.atividades.map((a, i) => fatiar(a.id, { mes, tipo: "lab", texto: a.texto, titulo: a.texto, minutos: i === 3 ? 360 : 390 })) : [];
  const evid = lab ? [{ id: `${lab.id}-evid`, baseId: `${lab.id}-evid`, ultima: true, mes, tipo: "evidencia" as const, texto: `Registrar as evidências do laboratório M${String(mes).padStart(2, "0")} (abrir o mês e preencher)`, minutos: 30 }] : [];
  return [...atividades.flatMap((atividade, i) => [...teoria.filter(t => semanaDoModulo.get(t.baseId) === (mes - 1) * 4 + i + 1), ...atividade]), ...evid];
};

export const TAREFAS: Tarefa[] = Array.from({ length: DURACAO_MESES }, (_, i) => doMes(i + 1)).flat();
export const tarefaById = new Map(TAREFAS.map(t => [t.id, t]));
const inglesPrimeiroCiclo = [
  "No README da central de suporte, escreva em inglês um parágrafo sobre o problema que a API resolve e três cenários de aceite para abertura e triagem de chamados.",
  "No README da central de suporte, descreva em inglês o diagrama C4 e o papel de cada módulo. Se a escolha do monólito modular já estiver definida, anote a justificativa para o ADR.",
  "Atualize o README em inglês com os passos já testados para executar a API ASP.NET Core com PostgreSQL e experimentar a abertura e a triagem de um chamado.",
  "Publique em inglês o ADR da escolha do monólito modular. Registre o contexto, as alternativas consideradas, a decisão e as consequências para a central de suporte."
];

export const atividadeDeIngles = (tarefa?: Tarefa) => {
  if (!tarefa) return;
  const ciclo = plano[tarefa.mes - 1];
  if (!ciclo) return;
  const semanaDoCurso = semanaDoModulo.get(tarefa.baseId);
  const [mes, , titulo, semanas] = ciclo;
  const atividade = laboratorios[mes - 1].atividades.findIndex(a => a.id === tarefa.baseId);
  const semana = semanaDoCurso !== undefined ? (semanaDoCurso - 1) % 4 : atividade >= 0 ? atividade : 3;
  const instrucao = mes === 1 ? inglesPrimeiroCiclo[semana] : semana === 3
    ? "Registre em inglês a decisão do ciclo em um ADR, com alternativas e consequências. Se a semana não tiver uma decisão de arquitetura, atualize o README com o resultado e como reproduzi-lo."
    : "Atualize o README da central de suporte em inglês com o objetivo abaixo, o que já foi feito e como verificar o resultado.";
  return { titulo: `Ciclo ${mes} · Semana ${semana + 1} · ${titulo}`, objetivo: semanas[semana], instrucao };
};

export const assuntoById = new Map(assuntos.map(x => [x.id, x]));
export const pilarDe = (t: Tarefa): Pilar | undefined => t.assuntoId ? assuntoById.get(t.assuntoId)?.pilar : undefined;

export const feita = (t: Tarefa, done: Set<string>, valores: Valores) => {
  if (done.has(t.id) || done.has(t.baseId)) return true;
  if (t.tipo !== "evidencia") return false;
  const ev = laboratorios[t.mes - 1]?.evidencias ?? [];
  return ev.length > 0 && ev.every(e => e.id in valores);
};
/** A marcação de uma sessão não conclui as demais. Desmarcá-la também desfaz o id original, se houver. */
export const idsParaMarcar = (t: Tarefa, valor: boolean) => valor ? [t.id] : [...new Set([t.id, t.baseId])];

// Sessões de cada tarefa (baseId → tarefas), montado uma vez.
const sessoesDe = new Map<string, Tarefa[]>();
TAREFAS.forEach(t => { const ss = sessoesDe.get(t.baseId); if (ss) ss.push(t); else sessoesDe.set(t.baseId, [t]); });
// Tarefas divididas em sessões (baseId → ids das sessões).
const SESSOES = [...sessoesDe].filter(([, ss]) => ss.length > 1).map(([b, ss]) => [b, ss.map(s => s.id)] as const);
/**
 * Regra única de "feito": o id original. Toda tarefa cujas sessões estão todas em `done` ganha o id original,
 * em qualquer ordem de marcação. O useProgress deriva esse conjunto para exibir o progresso sem gravar conclusão parcial.
 * Devolve o mesmo Set se nada muda.
 */
export const completarSessoes = (done: Set<string>) => {
  const faltam = SESSOES.filter(([b, ids]) => !done.has(b) && ids.every(id => done.has(id))).map(([b]) => b);
  return faltam.length ? new Set([...done, ...faltam]) : done;
};
/** Todos os ids de uma tarefa da trilha (o original e as sessões), para marcar ou desmarcar fora do painel Hoje. */
export const idsDaTarefa = (baseId: string) => [baseId, ...(sessoesDe.get(baseId) ?? []).filter(t => t.id !== baseId).map(t => t.id)];
/** Sessões feitas e total de uma tarefa (módulo de curso de 4h = 8 sessões). */
export const sessoesFeitas = (baseId: string, done: Set<string>, valores: Valores) => {
  const ss = sessoesDe.get(baseId) ?? []; return { feitas: ss.filter(t => feita(t, done, valores)).length, total: ss.length };
};
/** Próxima sessão pendente de uma tarefa (para adiantar um curso escolhido na aba Cursos); undefined se acabou. */
export const proximaSessao = (baseId: string, done: Set<string>, valores: Valores) => (sessoesDe.get(baseId) ?? []).find(t => !feita(t, done, valores));
/** Minutos de uma tarefa: a soma das sessões (a mesma conta da fila, com a estimativa por tipo quando falta duração). */
export const minutosTotais = (baseId: string) => (sessoesDe.get(baseId) ?? []).reduce((s, t) => s + t.minutos, 0);
/** Minutos que faltam de uma tarefa: a soma das sessões ainda não feitas (0 se concluída). */
export const minutosRestantes = (baseId: string, done: Set<string>, valores: Valores) =>
  done.has(baseId) ? 0 : (sessoesDe.get(baseId) ?? []).reduce((s, t) => s + (feita(t, done, valores) ? 0 : t.minutos), 0);
/** Módulos de curso na ordem da fila (a ordem das tarefas). */
const moduloById = new Map(MODULOS.map(m => [m.id, m]));
export const MODULOS_NA_FILA: Modulo[] = [...new Set(TAREFAS.filter(t => t.curso).map(t => t.baseId))].map(id => moduloById.get(id)).filter((m): m is Modulo => !!m);

/** Junta sessões seguidas da mesma tarefa (mesmo baseId) num grupo, para a interface mostrar um item só. */
export const agrupar = (ts: Tarefa[]): Tarefa[][] => ts.reduce<Tarefa[][]>((gs, t) => {
  const ult = gs[gs.length - 1]; if (ult && ult[0].baseId === t.baseId) ult.push(t); else gs.push([t]); return gs;
}, []);

export const pendentes = (done: Set<string>, valores: Valores) => TAREFAS.filter(t => !feita(t, done, valores));

/* ───────── Dia de estudo: a grade de qua a dom define quanto tempo e de qual pilar ───────── */

export const diaDaSemana = (iso: string): DiaSemana | undefined => diaDeEstudo(iso);
/** Primeiro dia com estudo a partir de iso (nunca antes do início do plano). */
export const proximoDiaDeEstudo = (iso: string) => { let d = iso < INICIO ? INICIO : iso; while (!diaDaSemana(d)) d = addDias(d, 1); return d; };

export const ehCurso = (t: Tarefa) => !!t.curso;
export const tarefaDeVideoCurso = (t: Tarefa) => !!t.curso && t.formato === "vídeo";
const etapaDaSessao = (t: Tarefa) => {
  if (ehCurso(t)) return "Estudo dirigido";
  if (t.tipo === "evidencia") return "Revisão";
  const sessao = t.sessao?.[0] ?? 1;
  return sessao <= 8 ? "Construção" : sessao <= 11 ? "Validação" : "Revisão";
};
export const rotuloDaParte = (previsto: string, tarefas: Tarefa[]) => {
  const etapas = [...new Set(tarefas.map(etapaDaSessao))];
  return !etapas.length || (etapas.length === 1 && previsto.startsWith(etapas[0])) ? previsto : etapas.join(" · ");
};

/** Preenche a grade na ordem do plano, retomando a primeira sessão pendente. */
export const montarDia = (iso: string, done: Set<string>, valores: Valores, partes?: Set<number>): string[][] | null => {
  const d = diaDaSemana(iso); if (!d) return null;
  const fila = pendentes(done, valores);
  let i = 0;
  return d.partes.map((p, indice) => {
    const ids: string[] = [];
    let minutos = p.horas * 60;
    if (p.fonte === "fixo" || (partes && !partes.has(indice))) return ids;
    for (let t = fila[i]; t && t.minutos <= minutos && iso >= inicioAnoDoCiclo(t.mes); t = fila[++i]) {
      ids.push(t.id);
      minutos -= t.minutos;
    }
    return ids;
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
    partes.flat().forEach(id => { const t = tarefaById.get(id); if (t) idsParaMarcar(t, true).forEach(x => sim.add(x)); });
  }
  return out;
};

/**
 * Plano até `ate`: as tarefas já fixadas no painel Hoje (`fixas`, do dia `dataFixa`: hoje ou a prévia do próximo
 * dia de estudo) contam como feitas e a projeção começa no dia seguinte a elas (ou em `de`, se não há dia fixo).
 * A grade da semana e o resgate usam esta mesma função, para nunca discordarem.
 */
export const planoAte = (fixas: string[], dataFixa: string | null, de: string, ate: string, done: Set<string>, valores: Valores) => {
  const sim = new Set(done); fixas.forEach(id => { const t = tarefaById.get(id); if (t) idsParaMarcar(t, true).forEach(x => sim.add(x)); });
  const inicio = dataFixa ? addDias(dataFixa, 1) : de;
  return { de: inicio, dias: inicio <= ate ? projetarDias(inicio, ate, sim, valores) : new Map<string, string[][]>() };
};

/** Próxima pendente fora da lista de hoje, para o botão "adiantar". */
export const proximaTarefa = (done: Set<string>, valores: Valores, excluir: Set<string>, iso = hojeIso()) => {
  const fila = pendentes(done, valores);
  const mes = fila[0]?.mes;
  if (mes && iso < inicioAnoDoCiclo(mes)) return undefined;
  return fila.find(t => t.baseId === fila[0]?.baseId && !excluir.has(t.id));
};

function prever(alvo: (t: Tarefa) => boolean, done: Set<string>, valores: Valores, hoje: string, listaDeHoje?: Set<string>) {
  const sim = new Set(done), falta = () => TAREFAS.some(t => alvo(t) && !feita(t, sim, valores));
  if (!falta()) return null;
  let d = hoje < INICIO ? INICIO : hoje;
  for (let i = 0; i < 5000; i++, d = addDias(d, 1)) {
    const ids = d === hoje && listaDeHoje ? [...listaDeHoje] : montarDia(d, sim, valores)?.flat();
    if (!ids) continue;
    ids.forEach(id => { const t = tarefaById.get(id); if (t) idsParaMarcar(t, true).forEach(x => sim.add(x)); });
    if (!falta()) return d;
  }
  return null;
}

export const previsaoCursos = (done: Set<string>, valores: Valores, hoje: string, listaDeHoje?: Set<string>) =>
  prever(ehCurso, done, valores, hoje, listaDeHoje);
export const previsaoMes = (mes: number, done: Set<string>, valores: Valores, hoje: string, listaDeHoje?: Set<string>) =>
  prever(t => t.mes === mes, done, valores, hoje, listaDeHoje);
export const metaMes = fimMes;
