# .NET, Arquitetura e Engenharia de IA

Roadmap de 36 etapas, com oito horas semanais como referência. O projeto é uma plataforma interna em ASP.NET Core que evolui com um assistente de documentação e operação. C# é a linguagem da aplicação. Python entra nos experimentos de machine learning, treino e avaliação. O plano mantém inglês, carreira internacional e preparação para mudança.

| Etapa | Entrega |
| --- | --- |
| M1–M3 | API C# com saída estruturada, arquitetura hexagonal, testes de integração e RAG com PostgreSQL/pgvector. |
| M4–M6 | Avaliação em CI, autorização antes da recuperação e workflow de leitura com MCP. |
| M7–M12 | DDD, comparação entre regras, ML clássico e LLM, infraestrutura reproduzível, RAG híbrido e system design. |
| M13–M24 | Eventos, consistência, observabilidade, SLOs, gateway de modelos, agentes com estado e portfólio técnico. |
| M25–M36 | Governança, modernização, treino com PyTorch, inferência de modelos abertos e liderança técnica. |

## Cursos na trilha

A aba **Cursos** mostra a fila. A tabela indica em que etapa cada conteúdo vira prática. O catálogo público da Formação IA agrupa os temas em 12 módulos. O histórico do projeto registra os primeiros módulos já feitos na plataforma, cuja numeração pode ser diferente. A fila usa a revisão por assunto para reaproveitar esse estudo.

| Formação | Aplicação no roteiro |
| --- | --- |
| [Branas · Arquitetura de Software](https://www.branas.io/formacoes/arquitetura-de-software) | Testes, Test Patterns, hexagonal e Clean Architecture no M2. SOLID e DDD no M7. Infraestrutura em Docker, CI, Terraform e AWS nos M2, M4, M9 e M17. APIs no M2, microservices conforme retries, eventos e consistência entram no M11–M13. Design Patterns no M24–M25, frontend no M26 e refactoring no M28. |
| [Branas · Inteligência Artificial](https://branas.io/formacoes/inteligencia-artificial) | LLMs no M1 e RAG no M3. Harness, Rules e Spec-Driven para trabalhar no repositório no M4. Context, Skills, MCP e construção de agentes no M6. Second Brain no M25. OpenClaw e Hermes nos M27 e M29 para comparar autonomia e operação com o workflow .NET. |
| Alura · Qualidade e IA | [Testes de integração em APIs .NET](https://www.alura.com.br/curso-online-testes-dotnet-aplicando-testes-integracao-apis) no M2, [avaliação no CI com DeepEval](https://www.alura.com.br/curso-online-gitactions-mlflow-deepeval) no M4 e [MCP](https://www.alura.com.br/curso-online-model-context-protocol) no M6. Os exemplos de avaliação em Python informam os critérios aplicados à API .NET. |
| Alura · ML e recuperação | [Scikit-learn](https://www.alura.com.br/curso-online-python-scikit-learn-regressao-classificacao-clustering) no M8 para a baseline, [RAG avançado](https://www.alura.com.br/curso-online-langchain-rag-avancado) no M22 e [PyTorch](https://www.alura.com.br/curso-online-treinando-rede-neural-pytorch) no M31 para praticar treino e validação. |
| Alura · Operação | [Terraform](https://www.alura.com.br/curso-online-terraform-provisionando-infraestrutura-na-nuvem) e [OpenTelemetry/Grafana](https://www.alura.com.br/curso-online-observabilidade-e-monitoramento-em-ambientes-distribuidos) no M9, [Langfuse](https://www.alura.com.br/curso-online-langfuse-observabilidade-llms) no M13. Transponha os conceitos de Terraform do exemplo AWS para o ambiente Azure da PoC. |

Para a prática em C#, use as referências de [Microsoft.Extensions.AI](https://learn.microsoft.com/en-us/dotnet/core/extensions/artificial-intelligence), [avaliação de modelos](https://learn.microsoft.com/en-us/dotnet/ai/evaluation/libraries) e [Agent Framework](https://learn.microsoft.com/en-us/agent-framework/overview/). A duração de cada curso Alura na agenda é uma estimativa para as aulas. A carga divulgada no catálogo inclui outros tipos de atividade.

## Agenda e progresso

O painel **Hoje** monta as tarefas da grade de quarta a domingo. A lista fica fixa durante o dia e a prática aparece depois da teoria do mesmo assunto. Cursos têm janelas próprias e podem avançar antes do mês em que serão aplicados. No primeiro ano, os laboratórios seguem a ordem de evolução da PoC. Em desenvolvimento, `?hoje=2026-11-11` simula a data.

Os dados do plano ficam em `lib/data`. O progresso é salvo em `cronograma-staff:v5:local`, com exportação e importação JSON. Os assuntos e cursos reaproveitados mantêm seus IDs. Os laboratórios reescritos têm IDs próprios e as marcações anteriores continuam no backup. Com token, o app sincroniza marcações, evidências e cartões de revisão com o Neon.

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
