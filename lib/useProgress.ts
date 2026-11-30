"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { completarSessoes, idsDaTarefa } from "./data/agenda";
import { avaliar, isoDia, pendentes, revId, type Card, type Nota } from "./revisao";
import { atual as versaoAtual, comoAtual, iguais, nuvemVenceForaDe, parse, quando, rebase, rebaseEnvio, recuperarPendencia, saved, unirLegado, VAZIO, type State, type Valores } from "./progresso";
export type { Valores };
export type Sync = "sem-token" | "salvando" | "salvo" | "erro";
// Chave própria do esquema com base junto: uma aba ainda aberta com o app anterior grava em "cronograma-staff:v5" e não alcança esta.
// A chave anterior só é lida uma vez, quando esta ainda não existe.
const STORAGE_KEY = "cronograma-staff:v5:local", ANTERIOR_KEY = "cronograma-staff:v5", MAIN_KEY = "cronograma-staff:v4", LEGACY_KEY = "cronograma-staff:v3", TOKEN_KEY = "cronograma-staff:token", API = "/api/progresso";
const comoLegado = (s: State) => ({ done: [...s.done], valores: s.valores });

// Base: a última versão da nuvem que esta aba conhece, com a revisão do banco. As mudanças locais são medidas contra ela.
// Estado e base ficam na MESMA chave do localStorage: o par é sempre consistente, mesmo com várias abas gravando
// (base e estado de abas diferentes misturados fariam um item marcado por outra aba parecer desmarcado aqui).
type Base = { estado: State; rev: number };
const write = (s: State, b: Base | null, at?: string) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...saved(s, at), base: b ? { rev: b.rev, dados: saved(b.estado) } : undefined })); } catch {} return s; };
const lerToken = () => { try { return localStorage.getItem(TOKEN_KEY) ?? ""; } catch { return ""; } };
const gravarToken = (t: string) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch {} };
const localAt = () => { try { return quando(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")); } catch { return ""; } };
// Pendências por aba: com a sincronização ativa, cada aba guarda numa chave só dela o que ainda não chegou à nuvem (estado + base),
// e apaga quando o envio confirma. A chave principal é de quem gravou por último; se uma aba fecha antes de enviar,
// a próxima abertura incorpora a pendência que sobrou. Pendência recém-gravada é de aba viva, que envia sozinha.
const PENDENTE = "cronograma-staff:v5:pendente:";
const lerBase = (v: unknown): Base | null => { const j = v as { rev?: unknown; dados?: unknown } | null; const b = j && parse(j.dados); return b && typeof j!.rev === "number" ? { estado: b, rev: j!.rev as number } : null; };
const gravarPendente = (aba: string, s: State, b: Base | null) => { try { if (!b || iguais(s, b.estado)) localStorage.removeItem(PENDENTE + aba); else localStorage.setItem(PENDENTE + aba, JSON.stringify({ em: Date.now(), ...saved(s), base: { rev: b.rev, dados: saved(b.estado) } })); } catch {} };
// Pendências que sobraram de abas fechadas. Só são incorporadas depois da leitura da nuvem, comparando com o estado recém-lido
// (uma comparação com a cópia local deixaria uma edição velha passar por cima de um valor salvo depois em outro aparelho).
type Pendencia = { chave: string; pendente: State; base: State };
function lerPendencias(): Pendencia[] {
  const out: Pendencia[] = [];
  try {
    for (const k of Object.keys(localStorage).filter(k => k.startsWith(PENDENTE))) {
      const j = JSON.parse(localStorage.getItem(k) ?? "null"), s = parse(j), b = lerBase(j?.base);
      if (!s || !b) { localStorage.removeItem(k); continue; }
      if (Date.now() - Number(j.em ?? 0) < 5000) continue; // aba provavelmente viva: ela mesma envia
      out.push({ chave: k, pendente: s, base: b.estado });
    }
  } catch {}
  return out;
}
function read(): { estado: State; base: Base | null } {
  try {
    const now = localStorage.getItem(STORAGE_KEY);
    if (now) { const j = JSON.parse(now), s = parse(j); if (s) return { estado: s, base: lerBase(j?.base) }; }
    // Primeira abertura com esta versão: o progresso da chave anterior (v5 sem base, IDs da revisão 1) migra uma vez; sem base, a junção com a nuvem vira união.
    const principal = localStorage.getItem(MAIN_KEY); const estado = principal && parse(JSON.parse(principal)); if (estado) return { estado, base: null };
    const anterior = localStorage.getItem(ANTERIOR_KEY); const s5 = anterior && parse(JSON.parse(anterior)); if (s5) return { estado: s5, base: null };
    const old = localStorage.getItem(LEGACY_KEY); const legacy = old && parse(JSON.parse(old)); if (legacy) return { estado: { ...VAZIO, legacy: comoLegado(legacy) }, base: null };
  } catch {}
  return { estado: VAZIO, base: null };
}
const lerNuvem = async (): Promise<{ dados: unknown; rev: number }> => { const r = await fetch(API, { cache: "no-store" }); if (!r.ok) throw new Error(`GET ${r.status}`); const j = await r.json(); return { dados: j?.dados ?? null, rev: Number(j?.rev ?? 0) }; };

/**
 * Progresso local com sincronização na nuvem por concorrência otimista e junção de três vias:
 * cada gravação diz em que revisão da nuvem se baseou; se outra aba ou aparelho gravou antes, o servidor responde 409
 * com o estado atual, e o cliente reaplica sobre ele só o que mudou aqui desde a base (marcar, desmarcar, zerar, evidências).
 */
export function useProgress() {
  const [state, setState] = useState<State>(VAZIO); const [loaded, setLoaded] = useState(false); const [sync, setSync] = useState<Sync>("sem-token");
  // base: revisão da nuvem que esta aba conhece. lida: esta sessão já leu a nuvem (antes disso a base pode estar velha).
  const token = useRef(""), sujo = useRef(false), base = useRef<Base | null>(null), lida = useRef(false), leitura = useRef<Promise<void> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined), atual = useRef(state); atual.current = state;
  const emVoo = useRef(false), deNovo = useRef(false), aba = useRef(""); if (!aba.current) aba.current = Math.random().toString(36).slice(2);
  const opsNaLeitura = useRef<((s: State) => State)[]>([]), pendencias = useRef<Pendencia[]>([]);
  // previsto: estado com as operações já pedidas e ainda não renderizadas (base para a próxima operação que mexe em tudo).
  // tocados: o que esta sessão editou; num 409, só isso insiste contra a nuvem (tudo = zerou ou importou).
  const previsto = useRef<State | null>(null), tocados = useRef({ ids: new Set<string>(), chaves: new Set<string>(), cards: new Set<string>(), tudo: false }); previsto.current = null; // a cada render o estado já inclui as operações pedidas
  // Toda gravação local mantém o par estado+base e a pendência desta aba (só com sincronização ativa: sem token não há base).
  const escrever = useCallback((s: State, at?: string) => { write(s, base.current, at); if (token.current) gravarPendente(aba.current, s, base.current); return s; }, []);

  /** Aplica a nuvem: junta (ver `juntar`) e passa a usá-la como base. Resposta mais velha que a base atual é descartada. */
  const aplicar = useCallback((dados: unknown, rev: number, juntar: (local: State, antiga: State, nuvem: State) => State) => {
    if (base.current && lida.current && rev < base.current.rev) return false;
    const nuvem = comoAtual(dados), antiga = base.current?.estado ?? VAZIO;
    base.current = { estado: nuvem, rev }; lida.current = true;
    // Cliques feitos enquanto a primeira leitura estava no ar são reaplicados depois da junção, na ordem:
    // a junção sozinha perderia um "desmarcar" que fez o local voltar a ser igual à base.
    const ops = opsNaLeitura.current; opsNaLeitura.current = [];
    // Pendências de abas fechadas entram aqui, contra o estado já juntado com a nuvem; os cliques desta aba (mais novos) vêm por último.
    const pend = pendencias.current; pendencias.current = [];
    pend.forEach(x => { try { localStorage.removeItem(x.chave); } catch {} });
    if (ops.length || pend.length) sujo.current = true;
    const juntado = (p: State) => ops.reduce((acc, op) => op(acc), pend.reduce((acc, x) => recuperarPendencia(x.pendente, x.base, acc), juntar(p, antiga, nuvem)));
    atual.current = escrever(juntado(atual.current));
    // Pelo atualizador: uma marcação feita no mesmo instante (ainda não renderizada) também entra na junção.
    setState(p => { const x = juntado(p); escrever(x); atual.current = x; return x; });
    return true;
  }, [escrever]);
  // A leitura só acontece antes de esta sessão ter lido a nuvem. O que o local tem de diferente da base nesse momento é de uma sessão
  // anterior que não chegou a sincronizar: entra pela regra conservadora (campo que mudou na nuvem desde a base fica com a nuvem).
  // O que for clicado nesta sessão volta depois, pela fila de operações, e vence.
  const ler = useCallback(() => leitura.current ??= lerNuvem().then(n => { aplicar(n.dados, n.rev, recuperarPendencia); }).finally(() => { leitura.current = null; }), [aplicar]);

  const enviarAgora = useCallback(async () => {
    setSync("salvando");
    const tk = token.current;
    try {
      if (!lida.current) await ler(); // compartilha a leitura que estiver em andamento em vez de abrir outra
      for (let tentativa = 0; tentativa < 4; tentativa++) {
        const b = base.current!, s = atual.current;
        if (iguais(s, b.estado)) return setSync("salvo");
        const corpo = { ...saved(s, localAt() || undefined), baseRev: b.rev };
        const r: Response = await fetch(API, { method: "PUT", headers: { authorization: `Bearer ${tk}`, "content-type": "application/json" }, body: JSON.stringify(corpo) });
        // Só apaga o token se ainda for o mesmo desta requisição (o usuário pode ter salvo outro enquanto ela estava no ar).
        if (r.status === 401) { if (token.current === tk && lerToken() === tk) { token.current = ""; gravarToken(""); } return setSync("erro"); }
        const j: { dados?: unknown; rev?: unknown } | null = await r.json().catch(() => null);
        if (r.ok && typeof j?.rev === "number") { base.current = { estado: s, rev: j.rev }; escrever(atual.current); return setSync("salvo"); }
        if (r.status !== 409 || !j || !("dados" in j) || typeof j.rev !== "number") return setSync("erro");
        aplicar(j.dados, j.rev, (local, antiga, nuvem) => { const r = rebaseEnvio(local, s, antiga, nuvem); return tocados.current.tudo ? r : nuvemVenceForaDe(r, antiga, nuvem, tocados.current.ids, tocados.current.chaves, tocados.current.cards); });
      }
      setSync("erro");
    } catch { setSync("erro"); }
  }, [ler, aplicar, escrever]);

  // Um envio por vez: quem chega durante um envio só pede outro ao final, que sai com o estado mais novo.
  const enviar = useCallback(async (): Promise<void> => {
    if (!token.current) return setSync("sem-token");
    if (emVoo.current) { deNovo.current = true; return; }
    emVoo.current = true;
    try { await enviarAgora(); } finally { emVoo.current = false; }
    if (deNovo.current) { deNovo.current = false; return enviar(); }
  }, [enviarAgora]);

  useEffect(() => {
    token.current = lerToken(); const local = read(); base.current = local.base; atual.current = local.estado; if (token.current && local.base) pendencias.current = lerPendencias(); setState(local.estado); escrever(local.estado); if (!token.current) setSync("sem-token");
    // Falha ao ler a nuvem não é "nuvem vazia": a sessão fica sem leitura e o próximo envio relê antes de gravar.
    ler().then(() => { if (token.current) enviar(); }).catch(() => token.current && setSync("erro")).finally(() => setLoaded(true));
  }, [ler, enviar, escrever]);
  useEffect(() => { if (!sujo.current) return; sujo.current = false; clearTimeout(timer.current); timer.current = setTimeout(() => enviar(), 800); }, [state, enviar]);
  const gravar = useCallback((s: State) => { sujo.current = true; return escrever(s); }, [escrever]);
  // Operação explícita sobre o progresso; antes da primeira leitura da nuvem ela também fica guardada para ser reaplicada depois da junção.
  // Guardada no momento do clique (fora do atualizador): o atualizador pode rodar depois de a leitura já ter sido aplicada.
  const operar = useCallback((op: (s: State) => State) => { if (!lida.current) opsNaLeitura.current.push(op); previsto.current = op(previsto.current ?? atual.current); setState(p => gravar(op(p))); }, [gravar]);
  // Zerar e importar mexem no estado inteiro: viram a diferença entre o que estava na tela e o resultado, reaplicada em três vias.
  // Assim só some o que esta aba conhecia; o que só existia na nuvem (lido depois) fica.
  const operarTudo = useCallback((op: (s: State) => State) => { tocados.current.tudo = true; const antes = previsto.current ?? atual.current, depois = op(antes); operar(p => rebase(depois, antes, p)); }, [operar]);
  // Sempre com valor explícito (o que a pessoa viu na caixa): inverter "o que estiver lá" erraria se a nuvem mudou o item no mesmo instante.
  // Desmarcar um item pelo mapa desmarca também as sessões dele (senão voltaria a contar como concluído por derivação);
  // desmarcar uma sessão (que já vem junto com o id do item) não mexe nas outras sessões.
  const setMany = useCallback((ids: string[], value: boolean) => operar(p => {
    const done = new Set(p.done);
    const alvo = ids;
    // Item marcado inteiro: materializa as sessões antes de tirar só a sessão escolhida.
    if (!value) ids.forEach(id => {
      const sessoes = idsDaTarefa(id).slice(1);
      if (done.has(id) && sessoes.some(s => ids.includes(s))) sessoes.forEach(s => { done.add(s); tocados.current.ids.add(s); });
    });
    alvo.forEach(id => { tocados.current.ids.add(id); value ? done.add(id) : done.delete(id); });
    return { ...p, done };
  }), [operar]);
  const toggle = useCallback((id: string) => setMany([id], !completarSessoes(atual.current.done).has(id)), [setMany]);
  const setValor = useCallback((id: string, value: string) => { tocados.current.chaves.add(id); operar(p => { const next = { ...p.valores }; value.trim() ? next[id] = value : delete next[id]; return { ...p, valores: next }; }); }, [operar]);
  const salvarCard = useCallback((c: Card) => { tocados.current.cards.add(c.id); operar(p => ({ ...p, cards: { ...p.cards, [c.id]: c } })); }, [operar]);
  const removerCard = useCallback((id: string) => { tocados.current.cards.add(id); operar(p => { const cards = { ...p.cards }; delete cards[id]; return { ...p, cards }; }); }, [operar]);
  const avaliarCard = useCallback((id: string, nota: Nota) => {
    const hoje = isoDia(new Date()), c = (previsto.current ?? atual.current).cards[id]; if (!c) return;
    tocados.current.cards.add(id); tocados.current.ids.add(revId(hoje));
    const avaliado = avaliar(c, nota, hoje);
    operar(p => { const cards = { ...p.cards, [id]: avaliado }; const done = pendentes(cards, hoje).length ? p.done : new Set(p.done).add(revId(hoje)); return { ...p, done, cards }; });
  }, [operar]);
  // Sem token não há sincronização: a pendência desta aba sai, senão uma abertura futura a reaplicaria sobre o uso só local.
  const setToken = useCallback((t: string) => { token.current = t.trim(); gravarToken(token.current); if (token.current) enviar(); else { try { localStorage.removeItem(PENDENTE + aba.current); } catch {} setSync("sem-token"); } }, [enviar]);
  const exportJson = useCallback(() => { const url = URL.createObjectURL(new Blob([JSON.stringify(saved(state), null, 2)], { type: "application/json" })); const a = document.createElement("a"); a.href = url; a.download = `progresso-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url); }, [state]);
  const importJson = useCallback(async (file: File) => { try { const bruto: unknown = JSON.parse(await file.text()); const next = parse(bruto); if (!next) return { ok: false, message: "Arquivo inválido: falta a lista done." };
    // Backup de versão anterior: os IDs antigos coincidem com alguns novos, então entra só como histórico (somado ao que já houver).
    // Importar e zerar também passam pela fila de operações, para manter a ordem em relação aos cliques feitos antes da leitura da nuvem.
    if (!versaoAtual(bruto) && (bruto as { version?: unknown }).version !== 4) { operarTudo(p => ({ ...p, legacy: unirLegado(unirLegado(p.legacy, next.legacy), comoLegado(next)) })); return { ok: true, message: `Backup de versão anterior: ${next.done.size} marcações guardadas como histórico, sem contar como avanço.` }; }
    operarTudo(p => ({ ...next, legacy: unirLegado(p.legacy, next.legacy) })); return { ok: true, message: `${next.done.size} itens e ${Object.keys(next.valores).length} evidências importados.` }; } catch { return { ok: false, message: "Não consegui ler esse arquivo como JSON." }; } }, [operarTudo]);
  const reset = useCallback(() => operarTudo(p => ({ ...VAZIO, legacy: p.legacy })), [operarTudo]);
  // A tela e as contas usam o progresso efetivo (sessões completam o item; evidência só pelos campos). O gravado fica cru.
  const done = useMemo(() => completarSessoes(state.done), [state.done]);
  return useMemo(() => ({ ...state, done, loaded, sync, setToken, toggle, setMany, setValor, salvarCard, removerCard, avaliarCard, exportJson, importJson, reset, isDone: (id: string) => done.has(id), valorDe: (id: string) => state.valores[id] ?? "", temValor: (id: string) => id in state.valores }), [state, done, loaded, sync, setToken, toggle, setMany, setValor, salvarCard, removerCard, avaliarCard, exportJson, importJson, reset]);
}
export type ProgressApi = ReturnType<typeof useProgress>;
