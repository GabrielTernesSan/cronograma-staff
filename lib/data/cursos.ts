import type { TipoLeitura } from "../types";
export const FORMACOES = { ia: { fonte: "Formação IA · Rodrigo Branas", curto: "Branas IA", url: "https://branas.io/formacoes/inteligencia-artificial" }, arq: { fonte: "Arquitetura · Rodrigo Branas", curto: "Branas Arquitetura", url: "https://www.branas.io/formacoes/arquitetura-de-software" }, alura: { fonte: "Alura", curto: "Alura", url: "https://www.alura.com.br" }, fidelis: { fonte: "System Design · Matheus Fidelis", curto: "Fidelis", url: "https://fidelissauro.dev/system-design-sumario/" }, artigo: { fonte: "Artigos de referência", curto: "Artigo", url: "" }, leitura: { fonte: "Documentação", curto: "Documentação", url: "" } } as const;
// semana: semana do plano (1–144) em que o módulo é estudado; reforco: segunda fonte da mesma semana.
export type Modulo = { id: string; formacao: keyof typeof FORMACOES; titulo: string; assunto: string; semana: number; minutos?: number; url?: string; curso?: string; fonte?: string; reforco?: boolean };
export const MIN_LEITURA: Record<TipoLeitura, number> = { artigo: 40, doc: 60, curso: 90, livro: 120, ferramenta: 30, "vídeo": 90 };
type Referencia = [Modulo["formacao"], string, string?];
// Par: o artigo é a fonte principal (60 min) e a aula do Branas, da Alura ou a leitura é o reforço (30 min), na mesma semana.
// O artigo é do Fidelis quando ele cobre o tema; senão, do autor de referência do padrão (artigo, com o autor no título).
type Par = { principal: Referencia; reforco: Referencia };
const par = (principal: Referencia, reforco: Referencia): Par => ({ principal, reforco });
const referencias: (Referencia | Par)[][] = [
  [par(["fidelis", "Microsserviços, Monolitos e Domínios", "https://fidelissauro.dev/monolitos-microservicos/"], ["arq", "03 Arquitetura Hexagonal"]), par(["fidelis", "Microsserviços, Monolitos e Domínios", "https://fidelissauro.dev/monolitos-microservicos/"], ["arq", "03 Arquitetura Hexagonal"]), par(["artigo", "Ham Vocke (martinfowler.com): The Practical Test Pyramid", "https://martinfowler.com/articles/practical-test-pyramid.html"], ["arq", "01 Automação de Testes"]), par(["artigo", "Ham Vocke (martinfowler.com): The Practical Test Pyramid", "https://martinfowler.com/articles/practical-test-pyramid.html"], ["alura", "Testes de integração em APIs .NET", "https://www.alura.com.br/curso-online-testes-dotnet-aplicando-testes-integracao-apis"])],
  [["alura", "Classificação com scikit-learn", "https://www.alura.com.br/curso-online-python-scikit-learn-regressao-classificacao-clustering"]],
  [["ia", "01 LLMs e 03 Context Engineering"], ["leitura", "Microsoft.Extensions.AI", "https://learn.microsoft.com/en-us/dotnet/core/extensions/artificial-intelligence"]],
  [["ia", "09 RAG"], ["leitura", "RAG em .NET", "https://learn.microsoft.com/dotnet/ai/quickstarts/quickstart-ai-chat-with-data"]],
  [["alura", "Avaliação e CI com DeepEval", "https://www.alura.com.br/curso-online-gitactions-mlflow-deepeval"], ["leitura", "Avaliação de modelos em .NET", "https://learn.microsoft.com/en-us/dotnet/ai/evaluation/libraries"]],
  [["leitura", "Autorização em ASP.NET Core", "https://learn.microsoft.com/aspnet/core/security/authorization/introduction"]],
  [par(["fidelis", "Mensageria, Eventos, Streaming e Arquitetura Assíncrona", "https://fidelissauro.dev/mensageria-eventos-streaming/"], ["arq", "07 Microservices: Event-Driven Architecture"]), par(["fidelis", "Patterns de Resiliência", "https://fidelissauro.dev/resiliencia/"], ["arq", "07 Microservices: Retry e Fallback"])],
  [par(["fidelis", "Modelos de Deployment", "https://fidelissauro.dev/deployment-strategies/"], ["arq", "12 Infraestrutura: Docker, GitHub Actions e Terraform"]), par(["fidelis", "Monitoramento e Observabilidade", "https://fidelissauro.dev/observabilidade"], ["alura", "OpenTelemetry e observabilidade", "https://www.alura.com.br/curso-online-observabilidade-e-monitoramento-em-ambientes-distribuidos"])],
  [["ia", "06 MCPs e 08 Construção de Agentes"], ["leitura", "Microsoft Agent Framework", "https://learn.microsoft.com/en-us/agent-framework/overview/"]],
  [["alura", "Rede neural com PyTorch", "https://www.alura.com.br/curso-online-treinando-rede-neural-pytorch"]],
  [par(["fidelis", "Performance, Capacidade e Escalabilidade", "https://fidelissauro.dev/performance-capacidade-escalabilidade/"], ["arq", "07 Microservices: fundamentos e decomposição em bounded contexts"]), par(["fidelis", "Teorema CAP, Databases ACID e BASE", "https://fidelissauro.dev/teorema-cap/"], ["alura", "Arquitetura distribuída e escalável com .NET", "https://www.alura.com.br/curso-online-arquitetura-distribuida-escalavel-dotnet"])],
  [["leitura", "Comunicação de arquitetura com C4", "https://c4model.com/"]],
  [par(["fidelis", "Padrões de Comunicação Síncronos", "https://fidelissauro.dev/padroes-de-comunicacao-sincronos/"], ["arq", "10 APIs: REST, GraphQL e gRPC"]), par(["fidelis", "Padrões de Comunicação Síncronos", "https://fidelissauro.dev/padroes-de-comunicacao-sincronos/"], ["arq", "10 APIs: REST, GraphQL e gRPC"]), par(["artigo", "Martin Fowler: Bounded Context", "https://martinfowler.com/bliki/BoundedContext.html"], ["arq", "06 Domain-Driven Design"]), par(["artigo", "Martin Fowler: DDD Aggregate", "https://martinfowler.com/bliki/DDD_Aggregate.html"], ["arq", "06 Domain-Driven Design"])],
  [par(["fidelis", "Saga Pattern", "https://fidelissauro.dev/saga-pattern/"], ["arq", "07 Microservices: SAGA e Transactional Outbox"]), par(["fidelis", "Event Sourcing Pattern", "https://fidelissauro.dev/event-sourcing/"], ["arq", "06 Domain-Driven Design: Domain Events"])],
  [["alura", "Observabilidade, objetivos de serviço e incidentes", "https://www.alura.com.br/curso-online-observabilidade-e-monitoramento-em-ambientes-distribuidos"], ["leitura", "Preparação para a certificação AI-200 (Azure AI Cloud Developer)", "https://learn.microsoft.com/credentials/certifications/resources/study-guides/ai-200"]],
  [["leitura", "Autorização e proteção de dados em ASP.NET Core", "https://learn.microsoft.com/aspnet/core/security/authorization/introduction"]],
  [["alura", "Dados e classificação com scikit-learn", "https://www.alura.com.br/curso-online-python-scikit-learn-regressao-classificacao-clustering"]],
  [["leitura", "Modelos de visão e linguagem", "https://huggingface.co/blog/vlms"]],
  [["leitura", "Avaliação de modelos em .NET", "https://learn.microsoft.com/en-us/dotnet/ai/evaluation/libraries"], ["leitura", "Métricas de recuperação e resposta", "https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rag-evaluators"]],
  [["ia", "09 RAG: Hybrid Search, Reranking e failure modes"], ["leitura", "Avaliação de RAG", "https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rag-evaluators"]],
  [["ia", "08 Construção de Agentes: workflows e intervenção humana"], ["leitura", "Preparação para a certificação AI-103 (Azure AI App and Agent Developer)", "https://learn.microsoft.com/credentials/certifications/exams/ai-103/"]],
  [["leitura", "Integração de modelos em .NET", "https://learn.microsoft.com/en-us/dotnet/core/extensions/artificial-intelligence"]],
  [["alura", "OpenTelemetry e observabilidade", "https://www.alura.com.br/curso-online-observabilidade-e-monitoramento-em-ambientes-distribuidos"], ["leitura", "Observabilidade em IA generativa", "https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/observability?view=foundry"]],
  [["leitura", "Comunicação e documentação de arquitetura", "https://c4model.com/"]],
  [par(["artigo", "Robert C. Martin: The Clean Architecture", "https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html"], ["arq", "05 Clean Architecture"]), par(["artigo", "Robert C. Martin: The Clean Architecture", "https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html"], ["arq", "05 Clean Architecture"]), par(["artigo", "Neal Ford e Rebecca Parsons (Thoughtworks): Fitness function-driven development", "https://www.thoughtworks.com/insights/articles/fitness-function-driven-development"], ["arq", "05 Clean Architecture"]), par(["artigo", "Neal Ford e Rebecca Parsons (Thoughtworks): Fitness function-driven development", "https://www.thoughtworks.com/insights/articles/fitness-function-driven-development"], ["arq", "05 Clean Architecture"])],
  [["leitura", "Migração gradual com Strangler Fig", "https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig"]],
  [["leitura", "Arquitetura multi-tenant", "https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/overview"]],
  [["leitura", "Arquitetura de dados multi-tenant", "https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/storage-data"]],
  [["alura", "Treino e validação em PyTorch", "https://www.alura.com.br/curso-online-treinando-rede-neural-pytorch"], ["leitura", "Ajuste de modelos com LoRA", "https://huggingface.co/docs/peft/package_reference/lora"]],
  [["leitura", "Inferência local com ONNX Runtime", "https://onnxruntime.ai/docs/"]],
  [["leitura", "Princípios de confiabilidade e recuperação", "https://learn.microsoft.com/en-us/azure/well-architected/reliability/principles"]],
  [par(["fidelis", "Capacity Planning e Teoria das Filas", "https://fidelissauro.dev/capacity-planning/"], ["arq", "12 Infraestrutura: tipos de infraestrutura e serviços"]), par(["fidelis", "Estratégias de Cache", "https://fidelissauro.dev/caching/"], ["alura", "Arquitetura distribuída e escalável com .NET", "https://www.alura.com.br/curso-online-arquitetura-distribuida-escalavel-dotnet"])],
  [["leitura", "Avaliação contínua em .NET", "https://learn.microsoft.com/en-us/dotnet/ai/evaluation/libraries"]],
  [["leitura", "Registros de decisão de arquitetura (ADR)", "https://adr.github.io/"]],
  [par(["fidelis", "Load Balancers e Proxies Reversos", "https://fidelissauro.dev/load-balancing/"], ["arq", "07 Microservices (revisão para entrevista)"]), par(["fidelis", "Princípios de Sharding e Particionamento", "https://fidelissauro.dev/sharding/"], ["leitura", "System Design Primer", "https://github.com/donnemartin/system-design-primer"])],
  [["leitura", "Apresentação de arquitetura com C4", "https://c4model.com/"]],
];
// Os títulos de Branas são os módulos da página de cada formação. Cada ciclo tem quatro semanas com 90 min de fonte:
// com uma fonte ela ocupa as quatro semanas; com duas, a primeira fica nas semanas 1–2 e a segunda nas 3–4; com quatro, uma por semana.
// Um par divide os 90 min da semana entre o principal (60 min, a quarta) e o reforço (30 min, a quinta).
// O estudo cobre as partes da fonte ligadas à entrega da semana, não o curso inteiro. "parte k/N" conta as semanas do ciclo com a mesma fonte (some se ela aparece numa semana só).
// O id é a posição da semana (plano12-fonte-N, e plano12-fonte-N-reforco): trocar a fonte de um ciclo não perde o progresso salvo.
const modulo = ([formacao, titulo, url]: Referencia, base: Omit<Modulo, "formacao" | "titulo" | "url" | "curso">, rotulo: string): Modulo =>
  ({ ...base, formacao, titulo: rotulo ? `${titulo} · ${rotulo}` : titulo, url, curso: formacao === "alura" ? titulo : undefined });
const fonteDaSemana = (fontes: (Referencia | Par)[], s: number) => fontes.length === 4 ? fontes[s] : fontes[fontes.length > 1 && s >= 2 ? 1 : 0];
export const MODULOS: Modulo[] = referencias.flatMap((fontes, i) => {
  if (![1, 2, 4].includes(fontes.length)) throw new Error(`Ciclo ${i + 1}: use uma, duas ou quatro fontes`);
  const semanas = [0, 1, 2, 3].map(s => fonteDaSemana(fontes, s));
  // Rótulo "parte k/N" da referência ref na semana s, contando as semanas do ciclo que usam a mesma referência no mesmo papel.
  const rotulo = (ref: Referencia, s: number, papel: (f: Referencia | Par) => Referencia) => {
    const iguais = semanas.map((f, k) => [k, papel(f)] as const).filter(([, x]) => x[1] === ref[1]);
    return iguais.length > 1 ? `parte ${iguais.findIndex(([k]) => k === s) + 1}/${iguais.length}` : "";
  };
  const principal = (f: Referencia | Par) => Array.isArray(f) ? f : f.principal, reforco = (f: Referencia | Par) => Array.isArray(f) ? f : f.reforco;
  return semanas.flatMap((fonte, s) => {
    const semana = i * 4 + s + 1, id = `plano12-fonte-${semana}`, assunto = `plano12-m${i + 1}`;
    if (Array.isArray(fonte)) return [modulo(fonte, { id, assunto, semana, minutos: 90 }, rotulo(fonte, s, principal))];
    return [modulo(fonte.principal, { id, assunto, semana, minutos: 60 }, rotulo(fonte.principal, s, principal)),
      modulo(fonte.reforco, { id: `${id}-reforco`, assunto, semana, minutos: 30, reforco: true }, ["reforço", rotulo(fonte.reforco, s, reforco)].filter(Boolean).join(", "))];
  });
});
export const fonteDe = (m: Modulo) => m.fonte ?? FORMACOES[m.formacao].fonte;
export const fonteCurtaDe = (m: Modulo) => m.fonte ?? FORMACOES[m.formacao].curto;
export const urlDe = (m: Modulo) => m.url ?? FORMACOES[m.formacao].url;
export const cursoDe = (m: Modulo) => m.curso ?? FORMACOES[m.formacao].fonte;
