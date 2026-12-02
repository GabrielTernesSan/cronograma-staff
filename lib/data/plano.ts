import type { Pilar } from "../types";

// Cada ciclo: mês, pilar, título, as quatro semanas e a entrega. Os ids derivam da posição (plano12-m<mes>), não do texto.
export const plano: [number, Pilar, string, string[], string][] = [
  [
    1,
    "arquitetura",
    "Arquitetura e contrato da API",
    [
      "Defina o fluxo de abertura e triagem de chamados. Faça o diagnóstico de ASP.NET Core, persistência e teste. Escreva três cenários de aceite.",
      "Modele o contexto e os módulos em C4. Escolha um monólito modular e separe domínio, caso de uso e fronteiras de infraestrutura.",
      "Implemente o fluxo com ASP.NET Core e PostgreSQL. Use a autenticação disponível e uma política de acesso simples no servidor. Cubra a regra principal e o fluxo HTTP com testes.",
      "Teste entrada inválida e falha do banco. Revise o acoplamento, configure build e testes no CI e publique o ADR inicial."
    ],
    "API executável, C4, ADR e testes de sucesso e falha rodando no CI."
  ],
  [
    2,
    "ia",
    "Dados métricas e baseline",
    [
      "Defina rótulos e custos de erro. Monte casos representativos, revise exemplos ambíguos e separe desenvolvimento de teste por origem.",
      "Implemente uma classificação por regras em C#. Calcule matriz de confusão, precisão e recall por classe.",
      "Treine uma regressão logística com scikit-learn em um notebook. Compare com as regras no mesmo conjunto de desenvolvimento e procure sinais de vazamento.",
      "Analise erros de desenvolvimento e justifique uma métrica primária. Avalie uma única vez no conjunto retido e registre o resultado antes de corrigir. Registre qualidade, tempo de inferência e custo de manutenção."
    ],
    "Conjunto versionado, duas baselines reproduzíveis e critério para aceitar um modelo mais complexo."
  ],
  [
    3,
    "ia",
    "Integração de LLM em C Sharp",
    [
      "Estude tokens, contexto, geração e limites de saída. Teste um provedor com IChatClient e um cliente falso para os testes da API.",
      "Valide a saída estruturada em DTO. Defina timeout, cancelamento e comportamento para dado inválido ou indisponibilidade do provedor.",
      "Compare dois prompts ou modelos no conjunto de desenvolvimento. Registre qualidade, p95 e custo por tarefa com o mesmo protocolo.",
      "Rode a melhor opção no conjunto retido e documente em quais casos usar regras, modelo ou revisão humana."
    ],
    "Adaptador substituível, contrato testado e placar comparável às baselines do M2."
  ],
  [
    4,
    "ia",
    "Recuperação e RAG com fontes",
    [
      "Crie um corpus de procedimentos com origem, versão, identificação estável e metadados de acesso. Implemente ingestão e busca textual como referência.",
      "Gere embeddings e faça recuperação vetorial com PostgreSQL e pgvector. Compare dois tamanhos de trecho mantendo os demais fatores fixos.",
      "Gere a resposta com os trechos recuperados e referências auditáveis. Defina quando a resposta deve se abster.",
      "Rode perguntas com resposta e sem resposta. Compare busca textual e vetorial por recall@k e inspecione citações incorretas."
    ],
    "Demonstração de busca e resposta com fontes, corpus versionado e primeira medição de recuperação."
  ],
  [
    5,
    "ia",
    "Avaliações e melhoria de qualidade",
    [
      "Defina o contrato de avaliação. Inclua perguntas simples, ambíguas e sem evidência. Registre trechos esperados e justificativas.",
      "Meça recuperação, acerto das citações e abstenção separadamente. Automatize verificações determinísticas antes de usar juiz de modelo.",
      "Calibre uma amostra de julgamentos com revisão humana. Compare busca híbrida ou reranking com a linha de base no conjunto de desenvolvimento.",
      "Coloque no CI uma verificação rápida sem modelo. Rode a avaliação completa em rotina separada; valide uma única vez no conjunto retido e registre o resultado antes de corrigir, com versão, custo e limiar."
    ],
    "Avaliação reproduzível que detecta ao menos uma regressão conhecida e explica o que a métrica mede."
  ],
  [
    6,
    "ia",
    "Identidade e segurança da aplicação",
    [
      "Mapeie dados, identidades, fronteiras e abusos com dados sintéticos. Defina quem pode ver cada documento.",
      "Aplique autorização no servidor antes da recuperação. Teste duas identidades com conjuntos de fontes diferentes.",
      "Trate o conteúdo recuperado como entrada sem privilégios. Adicione casos defensivos para vazamento, instruções em documentos e registro indevido.",
      "Teste isolamento, segredo e auditoria. Documente risco residual e faça uma demo do caminho autorizado e do caminho negado."
    ],
    "Matriz de acesso, testes de isolamento e uma trilha de auditoria que omite conteúdo sensível."
  ],
  [
    7,
    "arquitetura",
    "Persistência filas e resiliência",
    [
      "Modele a ingestão como processo assíncrono. Compare worker no mesmo serviço e fila externa a partir do volume do cenário.",
      "Implemente processamento idempotente e transições de estado. Teste duplicata, interrupção e reinício durante a ingestão.",
      "Configure retry limitado, fila de falhas ou mecanismo equivalente. Separe falha transitória de entrada inválida.",
      "Faça uma demonstração de recuperação. Escreva um runbook e decida se outbox é necessário para a garantia que o sistema realmente exige."
    ],
    "Ingestão repetível, sem efeitos duplicados no teste e com recuperação demonstrada."
  ],
  [
    8,
    "cloud",
    "Entrega e observabilidade",
    [
      "Reproduza o ambiente com Docker. Descreva a infraestrutura como código com Bicep ou Terraform, faça deploy em um único ambiente de teste e automatize build, testes e configuração.",
      "Instrumente API, recuperação e chamadas de modelo com OpenTelemetry. Correlacione logs, métricas e traces por solicitação.",
      "Meça p95, erros e custo por resposta útil. Defina objetivos de serviço com base na linha de base e explicite o orçamento.",
      "Simule degradação controlada e confirme alerta, diagnóstico e rollback. Documente como executar o exercício novamente."
    ],
    "Ambiente reproduzível, painel com sinais úteis, runbook e evidência de rollback."
  ],
  [
    9,
    "ia",
    "Ferramentas workflows e agentes",
    [
      "Implemente uma consulta de status por função C# e um fluxo determinístico de referência. Aplique autorização fora do modelo.",
      "Modele entradas, saídas, falhas e limites da ferramenta. Compare integração direta e MCP somente de leitura.",
      "Experimente um agente com limite de passos e cancelamento. Faça a proposta de escrita passar por confirmação explícita da aplicação.",
      "Compare taxa de tarefa concluída, custo e falhas com o workflow. Se o ganho não justificar a complexidade, mantenha o caminho determinístico."
    ],
    "Comparativo no conjunto de desenvolvimento, validação final no conjunto retido e ADR que explica a escolha de automação."
  ],
  [
    10,
    "ia",
    "Treino e inferência de modelos",
    [
      "Treine uma rede pequena em PyTorch num dataset público. Relacione loss, gradiente, validação e sobreajuste ao resultado observado.",
      "Estude tokenização, atenção e diferença entre treino e inferência. Compare resultados com duas configurações de geração controladas.",
      "Compare um modelo local pequeno com um hospedado em uma tarefa fixa. Meça qualidade, latência e custo. Registre hardware e versão dos modelos.",
      "Escreva quando usar prompt, RAG ou ajuste fino. Se houver uma lacuna de comportamento demonstrada, descreva um experimento com teste retido."
    ],
    "Notebook reproduzível, comparação local e hospedada e critérios para decidir sobre ajuste fino."
  ],
  [
    11,
    "cloud",
    "Arquitetura distribuída e capacidade",
    [
      "Estime tráfego, concorrência e volume de ingestão. Compare limites do monólito com a opção de separar só o worker.",
      "Teste carga e saturação. Identifique o gargalo com traces e aplique uma intervenção como cache, fila ou limite de concorrência.",
      "Discuta consistência, eventos e compensação quando houver mudança de fronteira. Compare um deploy simples com orquestração em cenário de teste.",
      "Rode carga e falha novamente. Defenda a escolha com custo operacional, disponibilidade, latência e condições para migrar."
    ],
    "Design doc, estimativa de capacidade, benchmark antes e depois e ADR de distribuição."
  ],
  [
    12,
    "arquitetura",
    "Entrega final e comunicação técnica",
    [
      "Selecione três jornadas da demo, incluindo ausência de evidência e falha do provedor. Congele um conjunto de comparação para a apresentação.",
      "Organize README, C4, ADRs, conjunto de avaliação, execução local e resultados. Reproduza tudo em um ambiente limpo.",
      "Grave uma demo curta e escreva um resumo técnico em inglês. Pratique defender a escolha de arquitetura e uma limitação do modelo, e faça uma simulação de system design de 45 minutos em inglês.",
      "Peça a alguém para executar a demo e criticar as decisões. Feche com os resultados medidos e as três próximas melhorias por impacto."
    ],
    "Portfólio com versão tagueada, demo reproduzível, evidências e discussão de trade-offs."
  ],
  [
    13,
    "arquitetura",
    "Evolução de arquitetura e contratos",
    [
      "Reabra os ADRs do ano 1. Descreva dois novos cenários de uso e indique quais decisões precisam ser revistas.",
      "Mapeie dependências entre suporte, dados e automação. Defina contratos HTTP e de eventos e a política de compatibilidade.",
      "Implemente uma evolução compatível da API e teste um consumidor antigo e um novo.",
      "Defina indicadores de quebra e mantenha um inventário de consumidores e versões; revise o C4 com as mudanças."
    ],
    "Contrato versionado, testes de compatibilidade e ADR de evolução."
  ],
  [
    14,
    "arquitetura",
    "Eventos outbox e mensageria",
    [
      "Escolha um fluxo em que a perda do evento afeta o usuário. Compare chamada síncrona, fila e publicação por outbox.",
      "Publique o evento a partir de um registro de outbox gravado na mesma transação do chamado.",
      "Implemente consumidor idempotente e teste entrega duplicada, atraso e processamento fora de ordem.",
      "Rode reprocessamento com correlação e explique a garantia de entrega que a implementação fornece."
    ],
    "Fluxo assíncrono com evidência de recuperação, efeitos únicos e decisão de consistência."
  ],
  [
    15,
    "cloud",
    "Confiabilidade e resposta a incidentes",
    [
      "Defina indicadores centrados no usuário para API, ingestão e resposta com fontes. Escolha SLOs com base na linha de base.",
      "Configure alerta que combine consumo de orçamento de erro e impacto observado.",
      "Modele degradação do provedor e compare fallback para busca com abstenção explícita.",
      "Conduza um exercício de incidente no ambiente de teste, registre tempos e publique um postmortem sem culpabilizar pessoas."
    ],
    "Painel, runbook, exercício de incidente e ações com responsáveis."
  ],
  [
    16,
    "ia",
    "Segurança e privacidade por desenho",
    [
      "Atualize o threat model para serviços, usuários, documentos e provedores. Classifique dados por finalidade e acesso.",
      "Teste autorização negativa, segregação entre perfis e retenção com dados fictícios.",
      "Redija logs e traces antes de enviá-los. Use identidades distintas e privilégio mínimo para serviço e worker.",
      "Revise a trilha de auditoria, a exclusão de dados de teste e os riscos residuais com alguém externo ao projeto."
    ],
    "Matriz de acesso, testes de isolamento e registro das decisões de retenção."
  ],
  [
    17,
    "ia",
    "Qualidade de dados e machine learning aplicado",
    [
      "Defina contrato de dados e protocolo de anotação para novos chamados. Identifique duplicatas e conflito de rótulos.",
      "Compare uma regra com um modelo clássico sob desbalanceamento. Justifique a métrica e o limiar por custo de erro.",
      "Versione dados, código e parâmetros. Rode uma validação temporal e examine erros por origem.",
      "Congele uma escolha antes do teste retido. Decida se entrega como regra C#, artefato de modelo ou rotina offline."
    ],
    "Relatório reproduzível de métricas por classe e decisão de integração."
  ],
  [
    18,
    "ia",
    "IA multimodal e rastreabilidade",
    [
      "Monte amostras públicas ou sintéticas de formulários com imagens e tabelas. Defina campos esperados e evidências.",
      "Compare OCR seguido de extração com um modelo multimodal sob a mesma entrada e orçamento.",
      "Valide campos no serviço C# e exija página ou trecho de origem para cada conclusão relevante.",
      "Compare precisão por tipo, latência e custo, incluindo abstenções. Escolha o tratamento para entradas ilegíveis."
    ],
    "Protótipo com rastreabilidade, conjunto rotulado e comparativo de duas abordagens."
  ],
  [
    19,
    "ia",
    "Avaliação avançada e decisão experimental",
    [
      "Separe conjuntos de desenvolvimento, regressão e teste retido por origem ou tempo.",
      "Compare julgamentos humanos com um juiz automatizado. Registre discordâncias, rubrica e critérios de desempate.",
      "Avalie uma mudança por vez e reporte variação por fatia. Defina quais regressões devem bloquear a entrega.",
      "Rode o teste retido depois de fixar a decisão. Abra um novo conjunto se usar resultados para iterar."
    ],
    "Rubrica calibrada, placar por caso e regra de aprovação documentada."
  ],
  [
    20,
    "ia",
    "Recuperação avançada em RAG",
    [
      "Catalogue erros da busca atual: trecho ausente, referência errada, dado obsoleto e falta de autorização.",
      "Compare busca híbrida, filtros e reranking em desenvolvimento, com recall@k e tempo de recuperação.",
      "Adicione versionamento do índice e reproduza a troca de versão com documentos atualizados ou removidos.",
      "Valide a variante escolhida no teste retido e registre o custo de reindexação e os limites conhecidos."
    ],
    "Comparativo de recuperação, rollback do índice e ADR da escolha."
  ],
  [
    21,
    "ia",
    "Ferramentas e workflows com estado",
    [
      "Separe passos determinísticos de decisões do modelo. Modele estados, prazos e condições de interrupção.",
      "Implemente retomada de um workflow, evitando repetir um passo que já produziu efeito.",
      "Use uma ferramenta MCP de leitura e esboce uma aprovação explícita da aplicação para ações que alteram dados de teste.",
      "Meça conclusão, chamadas e custo contra a versão do ano 1. Decida onde manter controle determinístico."
    ],
    "Workflow retomável, testes de interrupção e decisão baseada em resultados."
  ],
  [
    22,
    "cloud",
    "Modelos locais e serviço de inferência",
    [
      "Defina hardware, licenças e tarefa. Compare um modelo pequeno local com o serviço hospedado.",
      "Teste latência a frio e em regime, concorrência, memória e perda de qualidade na quantização.",
      "Exponha um adaptador compatível com a API C#. Defina timeout, limite de concorrência e fallback.",
      "Descreva capacidade, custo e restrições operacionais. Reproduza a comparação com a mesma versão e entradas."
    ],
    "Benchmark de inferência, integração com a API e critérios de escolha."
  ],
  [
    23,
    "cloud",
    "Operação de modelos e gestão de custo",
    [
      "Meça custo por tarefa útil, por modelo e por tipo de jornada, com limite de orçamento.",
      "Adicione versões de prompt e modelo à telemetria. Monitore mudanças de qualidade por região do conjunto de testes.",
      "Teste uma troca gradual de versão com critérios de parada e retorno à versão anterior.",
      "Compare custo, qualidade e manutenção com a linha de base. Escreva regras de resposta a mudanças."
    ],
    "Painel de qualidade e custo, versão rastreável e exercício de rollback."
  ],
  [
    24,
    "arquitetura",
    "Integração e defesa técnica",
    [
      "Selecione três jornadas que combinem API, recuperação, avaliação e operação em falhas planejadas.",
      "Crie um roteiro reproduzível e rode os testes, o comparativo de qualidade e o procedimento de recuperação.",
      "Escreva um estudo de caso em inglês com uma decisão de arquitetura, números e limites verificáveis. Faça uma simulação de system design de 45 minutos em inglês.",
      "Apresente o sistema para revisão e converta o feedback em um backlog priorizado para o ano 3."
    ],
    "Versão de referência do ano 2, demo e estudo de caso com evidências."
  ],
  [
    25,
    "arquitetura",
    "Arquitetura evolutiva e critérios de mudança",
    [
      "Revise o mapa do ano 2. Separe limites atuais, hipóteses e decisões que precisariam mudar sob crescimento.",
      "Escolha três atributos de qualidade e traduza cada um em uma checagem executável.",
      "Teste limites de dependência entre módulos e um indicador de operação; decida quando falhar no CI.",
      "Registre condições de revisão e conduza uma conversa de arquitetura com alternativas e consequências."
    ],
    "Mapa de evolução, checagens de arquitetura e registro de decisões."
  ],
  [
    26,
    "arquitetura",
    "Migração gradual e compatibilidade",
    [
      "Selecione uma parte da API existente para substituir sem parar a jornada do usuário.",
      "Desenhe roteamento gradual, compatibilidade de dados e rollback com passos verificáveis.",
      "Rode duas implementações com entradas de teste e compare resultados antes de trocar o tráfego.",
      "Simule uma migração interrompida, recupere a versão anterior e publique os critérios para encerrar a convivência."
    ],
    "Plano de migração executado em teste, checagens de paridade e rollback."
  ],
  [
    27,
    "arquitetura",
    "Plataforma de IA e isolamento por tenant",
    [
      "Modele dois tenants fictícios com permissões, volume e custo diferentes. Compare isolamento lógico e físico.",
      "Implemente a fronteira escolhida na API e na recuperação e teste troca de contexto e vazamento entre tenants.",
      "Aplique limites de uso por tenant e separe sinais de custo e latência sem expor conteúdo.",
      "Revise as garantias com um novo cenário de volume. Registre critérios para mudar o modelo de isolamento."
    ],
    "Demonstração de isolamento e limites por tenant com evidência de teste."
  ],
  [
    28,
    "ia",
    "Governança de dados e ciclo de vida",
    [
      "Faça o inventário de conjuntos, índices, artefatos e responsáveis. Registre origem e propósito dos dados.",
      "Modele retenção, atualização e exclusão também nas cópias e no índice. Use dados de teste.",
      "Valide acesso e rastreabilidade de um documento da ingestão até uma resposta com citação.",
      "Teste remoção e reindexação. Escreva evidências e limites que outra pessoa possa auditar."
    ],
    "Registro de linhagem e política de ciclo de vida exercitada."
  ],
  [
    29,
    "ia",
    "Personalização e ajuste fino com critério",
    [
      "Escolha uma falha de comportamento observada e declare a hipótese. Compare prompt, recuperação e ajuste de um modelo pequeno.",
      "Separe exemplos e teste retido. Estime custo e selecione uma configuração pequena e reproduzível.",
      "Rode um experimento de ajuste com dados públicos ou sintéticos e compare com a referência sob o mesmo protocolo.",
      "Abra o teste retido uma vez. Documente custo, repetibilidade e a opção de descartar a mudança."
    ],
    "Experimento controlado e decisão documentada de adoção ou descarte."
  ],
  [
    30,
    "ia",
    "Inferência no edge e multimodal",
    [
      "Defina uma jornada com limite de conectividade ou privacidade. Monte entradas e falhas representativas.",
      "Execute um componente local e compare qualidade, memória, latência e comportamento sem rede.",
      "Defina como a API C# recebe resultados e mantém a consistência quando a conexão volta.",
      "Compare solução local, híbrida e centralizada. Documente critério de escolha e suporte operacional."
    ],
    "Protótipo e comparação de execução local, híbrida e centralizada."
  ],
  [
    31,
    "cloud",
    "Resiliência e continuidade de serviço",
    [
      "Classifique jornadas por impacto e proponha objetivos de recuperação de tempo e de dados.",
      "Planeje backup, restauração e fallback para componentes da API, fila e índice.",
      "Em teste, simule indisponibilidade do provedor ou perda controlada do ambiente. Cronometre a recuperação.",
      "Compare objetivos e resultados; registre lacunas e ajuste o runbook para outra pessoa executar."
    ],
    "Restauração demonstrada, tempos medidos e plano de continuidade."
  ],
  [
    32,
    "cloud",
    "Capacidade e arquitetura para escala",
    [
      "Monte cenários de carga e custo com premissas explícitas. Separe tráfego de busca e ingestão.",
      "Meça saturação e filas, incluindo picos e carga concorrente de tenants.",
      "Compare duas mudanças, como cache, particionamento e separação de worker, uma por vez.",
      "Rode novo teste e defenda o desenho com custo operacional, limite atual e gatilho para revisar."
    ],
    "Modelo de capacidade, benchmarks e decisão explícita de escala."
  ],
  [
    33,
    "ia",
    "Avaliação contínua e operação de qualidade",
    [
      "Mapeie onde coletar feedback sem expor conteúdo e defina amostragem para revisão humana.",
      "Use um conjunto fixo para regressão e outro atualizado para mudanças de domínio; registre suas versões.",
      "Configure alertas de regressão com casos comparáveis e exercite um rollback por qualidade.",
      "Faça análise de causa de uma regressão simulada e revise as metas e o protocolo de avaliação."
    ],
    "Rotina de qualidade com evidência de alerta, rollback e análise de causa."
  ],
  [
    34,
    "arquitetura",
    "Liderança técnica e adoção responsável",
    [
      "Escolha um problema concreto do time e escreva uma proposta de adoção com hipótese e medida de sucesso.",
      "Produza guia, exemplo e um caminho de adoção de baixo custo usando a plataforma de estudo.",
      "Conduza uma revisão com outra pessoa; adapte o guia conforme dúvidas, custos e limites observados.",
      "Escreva um resumo executivo curto com decisão recomendada, alternativas, evidências e próximos passos."
    ],
    "Proposta testada com feedback e plano de adoção mensurável."
  ],
  [
    35,
    "arquitetura",
    "System design e defesa em entrevistas",
    [
      "Faça uma entrevista simulada em português sobre RAG, consistência e resiliência usando números e hipóteses.",
      "Repita em inglês outra pergunta, como isolamento multi-tenant ou custo por tarefa útil.",
      "Revise lacunas com pequenos experimentos e prepare histórias de decisão e impacto verificável.",
      "Peça revisão externa e registre o que você consegue defender e o que ainda depende de trabalho."
    ],
    "Duas simulações, respostas revisadas e portfólio técnico alinhado aos resultados."
  ],
  [
    36,
    "arquitetura",
    "Projeto integrador e plano de continuidade",
    [
      "Defina critérios de saída para qualidade, segurança, operação e capacidade com base no que mediu.",
      "Integre as decisões que fizeram diferença e prepare uma versão executável por outra pessoa.",
      "Faça demo técnica com recuperação de falha e apresente resultados, trade-offs e limites em inglês.",
      "Revise os ADRs dos três anos, compare ponto de partida e resultados e priorize o próximo trimestre."
    ],
    "Versão final reproduzível, dossiê de arquitetura, placar e plano do próximo trimestre."
  ]
];
