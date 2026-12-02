# .NET, Arquitetura e Engenharia de IA

Trilha de três anos, com 36 ciclos de quatro semanas (144 semanas, 1.296 horas), iniciada em 30/11/2026. Cada ano tem 48 semanas planejadas e quatro semanas de reserva para férias, lacunas ou replanejamento. O projeto condutor é uma central de suporte em ASP.NET Core com dados sintéticos ou públicos.

| Ciclos | Entrega |
| --- | --- |
| M1–M3 | API modular com autorização básica, baselines e contrato de LLM. |
| M4–M6 | RAG com fontes, avaliação e autorização por documento. |
| M7–M9 | Ingestão resiliente, observabilidade e comparação entre workflow e agente. |
| M10–M12 | Treino e inferência, decisão sobre distribuição e portfólio reproduzível. |
| M13–M24 | Arquitetura, operação, segurança, dados, avaliação avançada e segundo integrador. |
| M25–M36 | Evolução de plataforma, governança, modelos, resiliência, liderança e projeto final. |

Cada semana reserva 90 minutos para estudo dirigido, quatro horas para construir, 90 minutos para validar, uma hora para revisar e uma hora de inglês na quarta. Use recuperação ativa em 1, 7 e 21 dias. A quarta semana consolida README, teste ou avaliação reproduzível e ADR quando houver decisão. Registre pergunta, entrega, resultado, erro e próxima decisão. Se perder uma semana, retome a entrega pendente.

Em arquitetura, um artigo é a fonte principal da semana (1h na quarta): os de system design de Matheus Fidelis (fidelissauro.dev) e, nos temas que ele não cobre (testes, DDD, Clean Architecture), os autores de referência do padrão; sempre com um reforço de 30 min na quinta: um módulo do Branas, um curso da Alura ou documentação. Branas orienta IA com os módulos reais da formação; Alura ajuda a exercitar lacunas por etapa; documentação oficial apoia a implementação em C# e a preparação para as certificações AI-200 (M15) e AI-103 (M21). A aba **Cursos** apresenta fontes por semana, como "parte k/N" de cada fonte do ciclo. Os 90 minutos são o tempo reservado para estudar os trechos relevantes ao exercício.

O painel **Hoje** usa a fila sequencial de estudo e entregas. As tarefas ficam fixas durante o dia. Em desenvolvimento, `?hoje=2026-12-02` simula a data. O progresso fica em `cronograma-staff:v5:local`, com importação e exportação JSON; os IDs novos não sobrescrevem os dados antigos, que continuam no exportável. Evidências e cartões de revisão também são preservados e sincronizados com Neon quando houver token.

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
