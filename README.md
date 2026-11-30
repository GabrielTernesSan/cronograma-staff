# Senior Abroad: Architecture, AI Engineering & Cloud

Roadmap de 36 meses (início em 10/11/2026, até nov/2029), com oito horas semanais como referência, para chegar a sênior em IA e plataforma, fechar um contrato remoto internacional e sair do Brasil com visto de trabalho.

## O que mudou

- 36 laboratórios mensais em 12 trimestres, divididos em três anos: base sênior com IA, contrato remoto internacional e mudança com visto.
- Os laboratórios técnicos da versão anterior (especificação, Clean Architecture, RAG, agentes, evals, segurança, plataforma, eventos, SRE, governança) continuam; produto, receita e SaaS saíram do caminho principal.
- Novas trilhas de Inglês e Carreira & mudança: portfólio público, entrevistas de system design, busca de vaga, contrato, documentos, visto, saída fiscal e chegada.
- Seção de mercado (o que as vagas pedem em 2026 e leitura de futuro) e tabela de destinos com o salário mínimo de visto de 2026.
- Ritmo de 8h/semana, de quarta a domingo (1h na quarta, 1h30 na quinta e na sexta, 2h no sábado e no domingo), com uma grade fixa por pilar no topo da página: checkbox por dia, horas do mês e ofensiva de semanas focadas (6h ou mais).

## Reordenação de nov/2026

- Meses 1–6 montam o harness de IA do time (Codex + Claude Code): instruções, skills e permissões, ferramentas e MCP, evals no CI, segurança, custo e write-up. Cada laboratório entrega uma peça em um repositório real.
- Meses 7–12 ficam com a PoC: especificação, Clean Architecture, cloud, RAG, escala e Integrador I.
- Saíram os laboratórios de classificador, agente de deploy, LLMOps, segurança, cloud avançada e portfólio; os assuntos deles foram para o harness ou para a folga dos anos 2 e 3.
- A troca de mês de cada assunto está na tabela `MES` de `lib/data/trilha.ts`. O id continua o do mês original, então o progresso marcado não se perde.

## Hoje

No topo da página, o painel **Hoje** abre o dia da grade semanal (quarta a domingo; segunda e terça livres) e coloca, em cada parte do dia, as tarefas da trilha que cabem nela: teoria do pilar do dia, prática (só depois da teoria do mesmo assunto), laboratório, inglês e carreira. Dia perdido não vira atraso: o próximo dia de estudo começa da tarefa pendente seguinte. A data de início (`INICIO`), a grade (`SEMANA`, com a `fonte` de cada parte) e o tamanho das sessões (`SESSAO_MIN`) ficam em `lib/data/cronograma.ts`; a fila de tarefas e a montagem do dia, em `lib/data/agenda.ts`.

A lista fica fixa durante o dia, salva em `cronograma-staff:hoje:v2`; ao concluí-la, é possível adiantar a próxima tarefa. Tarefas de mais de 1h são divididas em sessões de 30 min, e a última conclui o item da trilha. Marcar a última tarefa de uma parte marca a parte na grade da semana (horas e ofensiva). Em dia livre ou antes do início, o painel mostra a prévia do próximo dia de estudo; em desenvolvimento, `?hoje=2026-11-11` simula a data. `npm run check:agenda` testa as regras.

## Dados e progresso

O conteúdo está em `lib/data/blocos.ts` e `lib/data/cronograma.ts`. A interface está em `components/Roadmap.tsx`.

Os módulos das formações de IA e de Arquitetura do Branas estão em `lib/data/cursos.ts`. Cada módulo entra como vídeo no assunto da trilha que cobre o mesmo tema, com a duração das aulas, e vai para o painel Hoje no mês desse assunto. Módulos sem assunto equivalente ganharam assuntos novos: SOLID no mês 7, design patterns nos meses 24–25, Second Brain no 25, frontend no 26, OpenClaw no 27 e Hermes no 29.

Os assuntos de aprofundamento em AI Engineering ficam no mapa, fora da fila obrigatória e dos atrasos.

O progresso é salvo em `cronograma-staff:v5:local`, com exportação e importação em JSON. A primeira abertura mantém as marcações da chave anterior `cronograma-staff:v4`. A chave `cronograma-staff:v3` continua disponível no exportável como histórico legado.

Com token, o app sincroniza marcações, evidências e cartões de revisão com o Neon. Cada gravação confere a revisão do banco e, em caso de conflito, reaplica as mudanças locais sobre a versão mais recente.

## Rodar localmente

```bash
npm install
npm run typecheck
npm run check:agenda
npm run check:progresso
npm run build
npm run dev
```

O plano não marca cursos, materiais, atividades ou evidências como concluídos por padrão.
