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

Regras da fila:
- A prática só aparece depois da teoria do mesmo assunto.
- As atividades do laboratório andam em ordem, e o registro de evidências vem depois da última.
- Tarefas com mais de 40 min viram sessões de até 30 min, para caber nas partes curtas da grade.
- Estudo técnico pode adiantar até um mês à frente do item mais atrasado. Carreira e mudança só entram a partir do mês delas no calendário.
- No domingo, sem assunto de inglês, a hora de inglês pega uma leitura da trilha para resumir em inglês.
- Dia perdido não vira atraso: o próximo dia de estudo começa da tarefa pendente seguinte.
- A previsão de cada mês simula essa mesma montagem dia a dia. O ano 1 tende a fechar algumas semanas depois do calendário e se acerta no M13.

Onde ficam as coisas:
- Em `lib/data/cronograma.ts`: a data de início (`INICIO`), a grade (`SEMANA`, com a `fonte` de cada parte) e o tamanho das sessões (`SESSAO_MIN`).
- Em `lib/data/agenda.ts`: a fila de tarefas e a montagem do dia.

A lista do dia fica fixa e é salva em `cronograma-staff:hoje:v4`. Em desenvolvimento, `?hoje=2026-12-02` simula a data. `npm run check:agenda` testa as regras.

## Dados e progresso

O conteúdo está nestes arquivos:
- `lib/data/trilha.ts`: os assuntos, com subtópicos, leituras verificadas e prática.
- `lib/data/blocos.ts`: os laboratórios.
- `lib/data/cronograma.ts`: a grade, o mercado, os materiais e os trimestres.

A interface está em `components/Roadmap.tsx`.

O progresso é salvo localmente em `cronograma-staff:v5:local` e sincronizado na nuvem (Neon, `GET`/`PUT /api/progresso`; gravar exige token). A chave anterior `cronograma-staff:v5` é migrada na primeira abertura. Também dá para exportar e importar em JSON.

A troca para a trilha de AI Engineer recomeçou o progresso do zero. O estado anterior (`cronograma-staff:v4`) vira histórico legado no exportável e não conta como avanço, venha ele do aparelho, da nuvem ou de um backup importado.

Dentro da v5, o campo `ids` marca a revisão do esquema de IDs. Dados salvos antes de assuntos mudarem de mês passam pela migração de `lib/progresso.ts` uma única vez.

Sincronização (`lib/useProgress.ts`, `lib/progresso.ts`, `app/api/progresso/route.ts`):
- **Revisão no banco:** a tabela tem a coluna `rev`, que o banco incrementa a cada gravação.
- **Base:** cada aba guarda a última versão da nuvem que conhece (estado e `rev`). A base fica na mesma chave do `localStorage` que o estado local, para os dois nunca se misturarem entre abas.
- **Gravação condicional:** o `PUT` envia `baseRev` e só grava se a linha ainda estiver nessa revisão.
- **Conflito:** se a linha mudou, o servidor responde 409 com o estado atual. O cliente reaplica sobre ele só o que mudou localmente desde a base (marcar, desmarcar, zerar, editar ou apagar evidência) e reenvia. O que foi alterado durante o envio é reaplicado numa segunda etapa.
- **Um envio por vez:** a leitura inicial é compartilhada, e respostas atrasadas são descartadas.
- **Versões antigas:** o servidor recusa gravações sem `version: 5` ou sem `baseRev`.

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
