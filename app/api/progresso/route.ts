import { timingSafeEqual } from "node:crypto";
import { garantirTabela, sql } from "@/lib/db";
import { atual, parse, quando, saved, VERSAO } from "@/lib/progresso";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const autorizado = (req: Request) => { const t = process.env.PROGRESSO_TOKEN, h = req.headers.get("authorization") ?? ""; if (!t || !h.startsWith("Bearer ")) return false; const a = Buffer.from(h.slice(7)), b = Buffer.from(t); return a.length === b.length && timingSafeEqual(a, b); };
const lerLinha = async () => { const r = await sql`SELECT dados, rev, atualizado_em FROM progresso WHERE id = 'default'`; return r[0] ?? null; };
// rev 0 = linha inexistente.
export async function GET() { try { await garantirTabela(); const r = await lerLinha(); return Response.json(r ? { dados: r.dados, rev: Number(r.rev), atualizadoEm: r.atualizado_em } : { dados: null, rev: 0 }, { headers: { "cache-control": "no-store" } }); } catch { return Response.json({ erro: "falha ao ler" }, { status: 500 }); } }
export async function PUT(req: Request) {
  if (!autorizado(req)) return Response.json({ erro: "não autorizado" }, { status: 401 });
  let body: unknown; try { body = await req.json(); } catch { return Response.json({ erro: "JSON inválido" }, { status: 400 }); }
  const s = parse(body); if (!s) return Response.json({ erro: "falta a lista done" }, { status: 400 });
  // Uma aba aberta com o app antigo não pode sobrescrever a trilha nova com IDs de outra versão.
  if (!atual(body)) return Response.json({ erro: `versão do progresso diferente de ${VERSAO}; recarregue a página` }, { status: 409 });
  // Concorrência otimista: só grava se a linha ainda está na revisão que o cliente leu (baseRev; 0 = linha inexistente).
  const baseRev = (body as { baseRev?: unknown }).baseRev;
  if (typeof baseRev !== "number" || !Number.isInteger(baseRev) || baseRev < 0) return Response.json({ erro: "falta baseRev; recarregue a página" }, { status: 409 });
  try {
    await garantirTabela();
    const dados = JSON.stringify(saved(s, quando(body) || undefined));
    // Cria a linha se não existe; se existe, só atualiza quando a revisão bate (uma linha antiga, de antes da coluna rev, está em 0).
    // O banco incrementa a revisão na mesma instrução, então duas gravações com a mesma base nunca passam as duas.
    const r = await sql`INSERT INTO progresso (id, dados, rev) VALUES ('default', ${dados}::jsonb, 1)
      ON CONFLICT (id) DO UPDATE SET dados = EXCLUDED.dados, rev = progresso.rev + 1, atualizado_em = now()
      WHERE progresso.rev = ${baseRev} RETURNING rev`;
    if (r.length) return Response.json({ ok: true, rev: Number(r[0].rev) });
    // Outra aba ou aparelho gravou antes: devolve o estado atual para o cliente reaplicar as mudanças dele e reenviar.
    const atualLinha = await lerLinha();
    return Response.json({ erro: "a nuvem mudou desde a última leitura", dados: atualLinha?.dados ?? null, rev: atualLinha ? Number(atualLinha.rev) : 0 }, { status: 409 });
  } catch { return Response.json({ erro: "falha ao gravar" }, { status: 500 }); }
}
