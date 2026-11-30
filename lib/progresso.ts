// Versão do formato salvo. A 5 recomeça o progresso na trilha de AI Engineer; dado da nuvem sem ela é ignorado.
export const VERSAO = 5;
export const atual = (v: unknown) => typeof v === "object" && v !== null && (v as { version?: unknown }).version === VERSAO;
export type Valores = Record<string, string>;
export type State = { done: Set<string>; valores: Valores; legacy?: { done: string[]; valores: Valores } };
export const valores = (v: unknown): Valores => typeof v !== "object" || v === null || Array.isArray(v) ? {} : Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, x]) => typeof x === "string" && x.trim() !== "")) as Valores;
export const parse = (v: unknown): State | null => { if (typeof v !== "object" || v === null || !Array.isArray((v as { done?: unknown }).done)) return null; const p = v as { done: unknown[]; valores?: unknown; legacy?: { done?: unknown[]; valores?: unknown } }; return { done: new Set(p.done.filter((x): x is string => typeof x === "string")), valores: valores(p.valores), legacy: p.legacy && Array.isArray(p.legacy.done) ? { done: p.legacy.done.filter((x): x is string => typeof x === "string"), valores: valores(p.legacy.valores) } : undefined }; };
export const saved = (s: State, savedAt = new Date().toISOString()) => ({ version: VERSAO, savedAt, done: [...s.done].sort(), valores: s.valores, legacy: s.legacy });
export const quando = (v: unknown): string => typeof v === "object" && v !== null && typeof (v as { savedAt?: unknown }).savedAt === "string" ? (v as { savedAt: string }).savedAt : "";
