// Versão do formato salvo. A 5 recomeça o progresso na trilha de AI Engineer; dado de versão anterior vira histórico.
export const VERSAO = 5;
export const atual = (v: unknown) => typeof v === "object" && v !== null && (v as { version?: unknown }).version === VERSAO;
export type Valores = Record<string, string>;
export type Legado = { done: string[]; valores: Valores };
export type State = { done: Set<string>; valores: Valores; legacy?: Legado };
export const VAZIO: State = { done: new Set(), valores: {} };
export const valores = (v: unknown): Valores => typeof v !== "object" || v === null || Array.isArray(v) ? {} : Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, x]) => typeof x === "string" && x.trim() !== "")) as Valores;

// Revisão do esquema de IDs dentro da v5. Dado salvo sem ela (ou com revisão menor) passa pela migração UMA vez ao ser lido;
// depois de migrado, é salvo com a revisão atual e não migra de novo (senão r3→r2 viraria r2→descartado na leitura seguinte).
export const IDS = 2;
// IDs da revisão 1 que mudaram na 2 (assunto trocou de mês, leitura saiu da lista, subtópico mudou de posição). null = deixou de existir.
const RENOMEADOS: [string, string][] = [["m02-readme-", "m11-readme-"], ["m08-behavioral-", "m09-behavioral-"], ["m11-genai-patterns-", "m12-genai-patterns-"], ["m12-fine-tuning-quando-", "m13-fine-tuning-quando-"]];
const TROCADOS: Record<string, string | null> = {
  "m01-fundamentos-r2": null, "m01-fundamentos-r3": "m01-fundamentos-r2", "m01-llm-apis-r3": null, "m03-ddd-r3": null, "m03-ddd-s4": null,
  "m08-redes-neurais-r2": null, "m08-redes-neurais-r3": "m08-redes-neurais-r2", "m13-consistencia-r2": null,
  "m10-modelos-linguagem-s1": "m10-modelos-linguagem-s2", "m10-modelos-linguagem-s2": "m10-modelos-linguagem-s3", "m10-modelos-linguagem-p": null,
  "m10-modelos-linguagem-s3": null, "m10-modelos-linguagem-s4": null, // o novo s4 junta os dois antigos: só migra com ambos marcados (ver parse)
};
export const migrarId = (id: string): string | null => {
  const i = id.indexOf("~"), base = i < 0 ? id : id.slice(0, i);
  let novo: string | null = base;
  if (base in TROCADOS) novo = TROCADOS[base];
  else { const r = RENOMEADOS.find(([de]) => base.startsWith(de)); if (r) novo = r[1] + base.slice(r[0].length); }
  if (novo === base) return id; // não mudou: mantém como está (inclusive sessão)
  return novo && i < 0 ? novo : null; // sessão (~s1) de item que mudou: o fatiamento mudou junto, então só o item inteiro migra
};
const migrarValores = (v: Valores) => Object.fromEntries(Object.entries(v).flatMap(([k, x]) => { const n = migrarId(k); return n ? [[n, x]] : []; }));

export const parse = (v: unknown): State | null => {
  if (typeof v !== "object" || v === null || !Array.isArray((v as { done?: unknown }).done)) return null;
  const p = v as { done: unknown[]; valores?: unknown; legacy?: { done?: unknown[]; valores?: unknown } };
  const ids = p.done.filter((x): x is string => typeof x === "string");
  const legacy = p.legacy && Array.isArray(p.legacy.done) ? { done: p.legacy.done.filter((x): x is string => typeof x === "string"), valores: valores(p.legacy.valores) } : undefined;
  // Só a v5 de revisão de IDs antiga passa pela migração; versões anteriores viram histórico como estão.
  const rev = (v as { ids?: unknown }).ids;
  if (!atual(v) || (typeof rev === "number" && rev >= IDS)) return { done: new Set(ids), valores: valores(p.valores), legacy };
  const migrados = new Set(ids.map(migrarId).filter((x): x is string => !!x));
  if (ids.includes("m10-modelos-linguagem-s3") && ids.includes("m10-modelos-linguagem-s4")) migrados.add("m10-modelos-linguagem-s4"); // perda+amostragem e BPE viraram um subtópico só
  return { done: migrados, valores: migrarValores(valores(p.valores)), legacy };
};
export const saved = (s: State, savedAt = new Date().toISOString()) => ({ version: VERSAO, ids: IDS, savedAt, done: [...s.done].sort(), valores: s.valores, legacy: s.legacy });
export const quando = (v: unknown): string => typeof v === "object" && v !== null && typeof (v as { savedAt?: unknown }).savedAt === "string" ? (v as { savedAt: string }).savedAt : "";

/** Soma dois históricos sem perder nada (o segundo vence só no mesmo campo de evidência). */
export const unirLegado = (a?: Legado, b?: Legado): Legado | undefined => !a ? b : !b ? a : { done: [...new Set([...a.done, ...b.done])], valores: { ...a.valores, ...b.valores } };
const temAlgo = (s: State) => s.done.size > 0 || Object.keys(s.valores).length > 0;

/**
 * Estado da nuvem em termos da versão atual. Dado de versão anterior não é avanço: vira histórico de uma trilha vazia.
 */
export const comoAtual = (dados: unknown): State => {
  const s = parse(dados); if (!s) return VAZIO;
  if (atual(dados)) return s;
  return { done: new Set(), valores: {}, legacy: temAlgo(s) ? unirLegado(s.legacy, { done: [...s.done], valores: s.valores }) : s.legacy };
};

/**
 * Junção de três vias: reaplica sobre a nuvem só o que mudou no local desde a base (a última versão da nuvem que o local conhecia).
 * Marcar, desmarcar, zerar e editar ou apagar evidência feitos aqui sobrevivem; o que outra aba fez e este cliente não tocou também.
 * Históricos são somados.
 */
const rebaseValores = (local: Valores, base: Valores, nuvem: Valores): Valores => {
  const vals = { ...nuvem };
  new Set([...Object.keys(base), ...Object.keys(local)]).forEach(k => {
    if (local[k] === base[k]) return; // não mexi aqui: vale o da nuvem
    if (k in local) vals[k] = local[k]; else delete vals[k];
  });
  return vals;
};
export const rebase = (local: State, base: State, nuvem: State): State => {
  const done = new Set(nuvem.done);
  base.done.forEach(id => { if (!local.done.has(id)) done.delete(id); });
  local.done.forEach(id => { if (!base.done.has(id)) done.add(id); });
  // Histórico: marcações só somam; evidências do histórico também em três vias (uma importação mais nova em outro aparelho vence uma cópia velha daqui).
  const legacy = !local.legacy && !nuvem.legacy ? undefined : {
    done: [...new Set([...(nuvem.legacy?.done ?? []), ...(local.legacy?.done ?? [])])],
    valores: rebaseValores(local.legacy?.valores ?? {}, base.legacy?.valores ?? {}, nuvem.legacy?.valores ?? {}),
  };
  return { done, valores: rebaseValores(local.valores, base.valores, nuvem.valores), legacy };
};
/**
 * Junção depois de um 409 em duas etapas, na ordem em que as mudanças aconteceram:
 * primeiro o que foi enviado (contra a base antiga), depois o que mudou aqui enquanto o envio estava no ar (contra o enviado).
 * Assim desmarcar e remarcar durante o envio não se perde.
 */
/**
 * Recupera a pendência de uma aba que fechou sem enviar: só reaplica o que ainda está como na base dela.
 * Se o item ou a evidência mudou depois (em outra aba ou já sincronizado), a mudança mais nova vence a pendência velha.
 */
export const recuperarPendencia = (pendente: State, base: State, agora: State): State => {
  const done = new Set(agora.done);
  new Set([...pendente.done, ...base.done]).forEach(id => {
    if (pendente.done.has(id) === base.done.has(id) || agora.done.has(id) !== base.done.has(id)) return;
    if (pendente.done.has(id)) done.add(id); else done.delete(id);
  });
  // Histórico: marcações só somam; evidências do histórico seguem a mesma regra dos campos atuais.
  const legacy = !agora.legacy && !pendente.legacy ? undefined : {
    done: [...new Set([...(agora.legacy?.done ?? []), ...(pendente.legacy?.done ?? [])])],
    valores: recuperarValores(pendente.legacy?.valores ?? {}, base.legacy?.valores ?? {}, agora.legacy?.valores ?? {}),
  };
  return { done, valores: recuperarValores(pendente.valores, base.valores, agora.valores), legacy };
};
const recuperarValores = (pendente: Valores, base: Valores, agora: Valores): Valores => {
  const vals = { ...agora };
  new Set([...Object.keys(pendente), ...Object.keys(base)]).forEach(k => {
    if (pendente[k] === base[k] || agora[k] !== base[k]) return; // a pendência não mexeu aqui, ou o campo já mudou depois
    if (k in pendente) vals[k] = pendente[k]; else delete vals[k];
  });
  return vals;
};
/**
 * Depois da junção de um 409: o que esta sessão não tocou segue a nuvem quando a nuvem mudou desde a base.
 * Só as edições feitas nesta sessão insistem; uma pendência herdada de sessão anterior não passa por cima de uma correção mais nova.
 */
export const nuvemVenceForaDe = (r: State, base: State, nuvem: State, ids: Set<string>, chaves: Set<string>): State => {
  const done = new Set(r.done), valores = { ...r.valores };
  new Set([...base.done, ...nuvem.done]).forEach(id => { if (ids.has(id) || nuvem.done.has(id) === base.done.has(id)) return; if (nuvem.done.has(id)) done.add(id); else done.delete(id); });
  new Set([...Object.keys(base.valores), ...Object.keys(nuvem.valores)]).forEach(k => { if (chaves.has(k) || nuvem.valores[k] === base.valores[k]) return; if (k in nuvem.valores) valores[k] = nuvem.valores[k]; else delete valores[k]; });
  return { ...r, done, valores };
};
export const rebaseEnvio = (local: State, enviado: State, base: State, nuvem: State): State => rebase(local, enviado, rebase(enviado, base, nuvem));
export const iguais = (a: State, b: State) =>
  a.done.size === b.done.size && [...a.done].every(id => b.done.has(id)) &&
  JSON.stringify(Object.entries(a.valores).sort()) === JSON.stringify(Object.entries(b.valores).sort()) &&
  JSON.stringify(a.legacy ?? null) === JSON.stringify(b.legacy ?? null);
