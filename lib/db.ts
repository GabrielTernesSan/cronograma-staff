// só servidor: usa DATABASE_URL, nunca importar de componente client
import { neon } from "@neondatabase/serverless";
export const sql = neon(process.env.DATABASE_URL!);
let pronto: Promise<unknown> | null = null;
// rev: revisão da linha, incrementada pelo banco a cada gravação (base da concorrência otimista).
export const garantirTabela = () => pronto ??= sql`CREATE TABLE IF NOT EXISTS progresso (id text primary key, dados jsonb not null, atualizado_em timestamptz not null default now())`
  .then(() => sql`ALTER TABLE progresso ADD COLUMN IF NOT EXISTS rev bigint not null default 0`)
  .catch(e => { pronto = null; throw e; });
