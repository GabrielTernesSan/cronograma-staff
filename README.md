# AI Engineer Abroad: AI Engineering & Architecture

Roadmap de 36 meses (início em 30/11/2026, até nov/2029), com 8 horas semanais, para virar AI Engineer sênior com base forte de arquitetura, fechar um contrato remoto internacional (mês 24) e sair do Brasil com visto de trabalho (mês 36).

## Foco

- **IA Engineering** (cerca de 3h por semana): LLMs em Python, RAG, evals, agentes, MCP, segurança de LLM, fine-tuning com critério, serving e LLMOps, com base de ML (NumPy, scikit-learn, PyTorch, transformers).
- **Arquitetura & Plataforma** (cerca de 3h por semana): fundamentos, ADR e C4, DDD, APIs, dados e pgvector, filas e workflows duráveis, sistemas distribuídos, resiliência, segurança, AWS, Kubernetes, SRE, FinOps e system design. O antigo pilar Cloud entrou aqui.
- **Inglês** e **Carreira & mudança**: portfólio público, entrevistas, busca de vaga, contrato, visto e chegada.
- 36 laboratórios mensais sobre uma mesma PoC: um assistente interno de IA. Cada laboratório técnico entrega algo de IA medido por eval e uma decisão de arquitetura registrada.
- A seção de mercado resume o que as vagas de AI Engineer pediam em 2026 (Python, LLMs, evals, agentes, RAG, cloud e o prêmio pago por sistemas distribuídos).
- **Revisão trimestral**: o mercado de IA muda rápido. Todo trimestre tem o marco "Revisar o roadmap", que pede para ler 20 vagas atuais e atualizar ferramentas, assuntos e links dos 3 meses seguintes em `lib/data/trilha.ts` e `lib/data/blocos.ts`.

## Hoje

No topo da página, o painel **Hoje** abre o dia da grade semanal e coloca, em cada parte do dia, as tarefas da trilha que cabem nela. A semana vai de quarta a domingo; segunda e terça ficam livres.

| Dia | Partes |
|---|---|
| Qua | 1h IA teoria |
| Qui | 30 min listening, 30 min carreira, 30 min prática de arquitetura |
| Sex | 1h IA teoria, 30 min prática de IA |
| Sáb | 1h arquitetura teoria, 1h laboratório |
| Dom | 1h inglês, 30 min arquitetura teoria, 30 min fechamento da semana |

A prática só aparece depois da teoria do mesmo assunto. Dia perdido não vira atraso: o próximo dia de estudo começa da tarefa pendente seguinte.

Onde ficam as coisas:
- Em `lib/data/cronograma.ts`: a data de início (`INICIO`), a grade (`SEMANA`, com a `fonte` de cada parte) e o tamanho das sessões (`SESSAO_MIN`).
- Em `lib/data/agenda.ts`: a fila de tarefas e a montagem do dia.

A lista do dia fica fixa e é salva em `cronograma-staff:hoje:v3`. Tarefas de mais de 1h são divididas em sessões de 30 min. Em desenvolvimento, `?hoje=2026-12-02` simula a data. `npm run check:agenda` testa as regras.

## Dados e progresso

O conteúdo está nestes arquivos:
- `lib/data/trilha.ts`: os assuntos, com subtópicos, leituras verificadas e prática.
- `lib/data/blocos.ts`: os laboratórios.
- `lib/data/cronograma.ts`: a grade, o mercado, os materiais e os trimestres.

A interface está em `components/Roadmap.tsx`.

O progresso é salvo localmente em `cronograma-staff:v5` e sincronizado na nuvem (Neon, `PUT /api/progresso` com token). Também dá para exportar e importar em JSON. A troca para a trilha de AI Engineer recomeçou o progresso do zero. O estado anterior (`cronograma-staff:v4`) fica no exportável como histórico legado e não conta como avanço. Dados da nuvem sem `version: 5` são ignorados.

## Rodar localmente

```bash
npm install
npm run typecheck
npm run check:agenda
npm run build
npm run dev
```

O plano não marca cursos, materiais, atividades ou evidências como concluídos por padrão.
