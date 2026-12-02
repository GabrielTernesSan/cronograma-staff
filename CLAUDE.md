# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal 36-month study roadmap (Next.js 16 App Router, React 19, Tailwind 4, TypeScript strict). UI, code identifiers, comments and commit messages are in Portuguese (`feat: ...`, `fix: ...`); keep that.

## Commands

- `npm run dev` / `npm run build` / `npm run start`
- `npm run typecheck`: `tsc --noEmit`
- `npm run check:agenda`: `scripts/check-agenda.cjs` is a plain Node script that transpiles the `lib/` `.ts` files on the fly with `typescript` and runs `node:assert` checks on dates, the task queue and the day planner. There's no test runner and no way to run a single test; to check one thing, add or edit an assertion in that script.
- Before committing: `typecheck`, `check:agenda`, `check:progresso`, `build`.
- Dev only: `?hoje=YYYY-MM-DD` in the URL simulates the current date for the Hoje panel.

## Architecture

**Content lives in code, not in a DB.** `lib/data/`:
- `plano.ts`: the 36 four-week cycles as `[mes, pilar, titulo, semanas, entrega]` tuples. Everything else is derived from it. Ids come from the position (`plano12-m<mes>`, `-s<n>` per week), not from the text, so editing a week's text keeps progress.
- `trilha.ts`: one `Assunto` per cycle (`plano12-m<mes>`), with the cycle's `MODULOS` as its `leituras` (`curso: true`).
- `blocos.ts`: one `laboratorio` per cycle (`laboratorios[mes - 1]`, `plano12-lab-<mes>`, four weekly `atividades`) and the scenario text `CONTEXTO`.
- `cursos.ts`: `referencias`, one or two sources per cycle: a Branas formação module (`ia`, `arq`, titled after the real module list on branas.io), an Alura course (`alura`, with its own URL), official docs (`leitura`) or a `par`. In architecture cycles a `par` makes an article the main source (60 min, fits Wednesday) and a Branas/Alura/docs source its reinforcement (30 min, fits Thursday), in the same week. The article is Matheus Fidelis's system design book (`fidelis`, fidelissauro.dev) when it covers the topic; otherwise it's the pattern's reference author (`artigo`: Fowler, Uncle Bob, Thoughtworks), with the author in the title. `MODULOS` gives 90 min of sources per week: one source fills weeks 1–4, two split into weeks 1–2 and 3–4, four give one per week. Each module carries its plan week (`semana`), which `agenda.ts` uses to put it before that week's lab activity. Ids are positional (`plano12-fonte-N`, plus `plano12-fonte-N-reforco` in a pair), so swapping a cycle's source keeps progress.
- `cronograma.ts`: `INICIO` (a Monday), 28-day cycles (`inicioMes`/`fimMes`) with a 4-week reserve after each 12 cycles (`emReserva`), the weekly grid `SEMANA` (Wed–Sun, 9h, including 1h of English on Wednesday) plus `DIAS_EXTRAS`, `SESSAO_MIN`, trimestres, destinos and market data. Each grid part has a `fonte` (`curso | teoria | pratica | tudo | lab | fixo`); `fixo` parts never get queue tasks.
- `agenda.ts`: flattens everything into one ordered queue, `TAREFAS`: per cycle, each week's course slot then that week's lab activity, then the evidence task. Tasks over 60 min are split into ~30-min sessions with ids `baseId~sN`; finishing the last session also marks `baseId` (`idsParaMarcar`). `montarDia` fills each non-`fixo` part of a day with the next pending tasks that fit, never starting a new year's cycles before that year begins. `useProgress` runs `completarSessoes` on load and on every save, so a task whose sessions are all done also has its `baseId`: `done.has(baseId)` is the one "done" rule. Unmark a task with `idsDaTarefa` (all its sessions), or the normalization marks it again. A missed day doesn't create a backlog: the next study day picks up from the next pending task.

**Ids are the contract.** Progress is one `Set<string>` of done ids shared by the trilha, labs, agenda, weekly grid and review cards. Renaming or reordering ids loses saved progress.

**Derived views** (pure functions over data + done set): `lib/grade.ts` (weekly grid, phases), `lib/stats.ts`, `lib/atrasos.ts` (what is overdue: days, topics, labs), `lib/revisao.ts` (spaced-repetition cards; clearing a day's queue marks `rev-<dia>`).

**State and sync:**
- `lib/progresso.ts`: `parse`/`saved` define the persisted JSON shape (`version: 5`). `parse` must keep accepting older payloads, defaulting any missing field.
- `lib/useProgress.ts`: client hook. The source of truth is localStorage `cronograma-staff:v5:local`. The previous roadmap progress is kept in exports. Changes are debounced into a revision-checked PUT to `/api/progresso` with a bearer token. On conflict the client reapplies local changes over the server revision.
- `app/api/progresso/route.ts` + `lib/db.ts`: Neon Postgres, a single row `id='default'` holding a jsonb column. GET is public; PUT requires `PROGRESSO_TOKEN`. Env (`.env.local`): `DATABASE_URL`, `PROGRESSO_TOKEN`. `lib/db.ts` is server-only.
- `lib/useHoje.ts`: "freezes" the day's task list in localStorage `cronograma-staff:hoje:plano12` the first time the day is opened.
- `lib/app-context.tsx`: `AppProvider`/`useApp` provides progress plus filters. `components/Roadmap.tsx` is the whole UI.

**Import constraint:** everything `check-agenda.cjs` loads (`lib/data/*`, `lib/datas.ts` and what they import) must use relative imports, not the `@/` alias, and may import from client modules only with `import type`. The script resolves modules with plain `require`.

`next.config.ts` sets `agentRules: false` so that Next doesn't write its own AGENTS.md/CLAUDE.md. `roteiro/` is an archive of the old .NET roadmap and isn't used by the app.
