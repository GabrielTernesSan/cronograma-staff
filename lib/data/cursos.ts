import type { TipoLeitura } from "../types";
export const FORMACOES = { ia: { fonte: "Formação IA · Rodrigo Branas", curto: "Branas IA", url: "https://branas.io/formacoes/inteligencia-artificial" }, arq: { fonte: "Arquitetura · Rodrigo Branas", curto: "Branas Arquitetura", url: "https://www.branas.io/formacoes/arquitetura-de-software" }, alura: { fonte: "Alura", curto: "Alura", url: "https://www.alura.com.br" }, leitura: { fonte: "Documentação", curto: "Documentação", url: "" } } as const;
export type Modulo = { id: string; formacao: keyof typeof FORMACOES; titulo: string; assunto: string; minutos?: number; url?: string; curso?: string; fonte?: string };
export const MIN_LEITURA: Record<TipoLeitura, number> = { artigo: 40, doc: 60, curso: 90, livro: 120, ferramenta: 30, "vídeo": 90 };
type Referencia = [Modulo["formacao"], string, string?];
const referencias: Referencia[][] = [
  [["arq", "Testes, arquitetura hexagonal, Clean e SOLID"], ["alura", "Testes de integração em APIs .NET", "https://www.alura.com.br/curso-online-testes-dotnet-aplicando-testes-integracao-apis"]],
  [["alura", "Classificação com scikit-learn", "https://www.alura.com.br/curso-online-python-scikit-learn-regressao-classificacao-clustering"]],
  [["ia", "LLMs e contexto"], ["leitura", "Microsoft.Extensions.AI", "https://learn.microsoft.com/en-us/dotnet/core/extensions/artificial-intelligence"]],
  [["ia", "RAG e recuperação com fontes"], ["leitura", "RAG em .NET", "https://learn.microsoft.com/dotnet/ai/quickstarts/quickstart-ai-chat-with-data"]],
  [["alura", "Avaliação e CI com DeepEval", "https://www.alura.com.br/curso-online-gitactions-mlflow-deepeval"], ["leitura", "Avaliação de modelos em .NET", "https://learn.microsoft.com/en-us/dotnet/ai/evaluation/libraries"]],
  [["leitura", "Autorização em ASP.NET Core", "https://learn.microsoft.com/aspnet/core/security/authorization/introduction"]],
  [["arq", "DDD, fronteiras e infraestrutura"]],
  [["alura", "OpenTelemetry e observabilidade", "https://www.alura.com.br/curso-online-observabilidade-e-monitoramento-em-ambientes-distribuidos"]],
  [["ia", "Ferramentas, agentes e MCP"], ["leitura", "Microsoft Agent Framework", "https://learn.microsoft.com/en-us/agent-framework/overview/"]],
  [["alura", "Rede neural com PyTorch", "https://www.alura.com.br/curso-online-treinando-rede-neural-pytorch"]],
  [["arq", "Sistemas distribuídos e infraestrutura"]],
  [["leitura", "Comunicação de arquitetura com C4", "https://c4model.com/"]],
  [["arq", "Arquitetura evolutiva, acoplamento e trade-offs"]],
  [["arq", "Eventos, consistência e outbox"]],
  [["alura", "Observabilidade, objetivos de serviço e incidentes", "https://www.alura.com.br/curso-online-observabilidade-e-monitoramento-em-ambientes-distribuidos"]],
  [["leitura", "Autorização e proteção de dados em ASP.NET Core", "https://learn.microsoft.com/aspnet/core/security/authorization/introduction"]],
  [["alura", "Dados e classificação com scikit-learn", "https://www.alura.com.br/curso-online-python-scikit-learn-regressao-classificacao-clustering"]],
  [["ia", "Modelos multimodais e grounding"]],
  [["leitura", "Avaliação de modelos em .NET", "https://learn.microsoft.com/en-us/dotnet/ai/evaluation/libraries"], ["leitura", "Métricas de recuperação e resposta", "https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rag-evaluators"]],
  [["ia", "Recuperação avançada e RAG"], ["leitura", "Avaliação de RAG", "https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rag-evaluators"]],
  [["ia", "Ferramentas, workflows e agentes"]],
  [["leitura", "Integração de modelos em .NET", "https://learn.microsoft.com/en-us/dotnet/core/extensions/artificial-intelligence"]],
  [["alura", "OpenTelemetry e observabilidade", "https://www.alura.com.br/curso-online-observabilidade-e-monitoramento-em-ambientes-distribuidos"], ["leitura", "Observabilidade em IA generativa", "https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/observability?view=foundry"]],
  [["leitura", "Comunicação e documentação de arquitetura", "https://c4model.com/"]],
  [["arq", "Arquitetura evolutiva e decisões"]],
  [["leitura", "Migração gradual com Strangler Fig", "https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig"]],
  [["leitura", "Arquitetura multi-tenant", "https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/overview"]],
  [["leitura", "Arquitetura de dados multi-tenant", "https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/storage-data"]],
  [["alura", "Treino e validação em PyTorch", "https://www.alura.com.br/curso-online-treinando-rede-neural-pytorch"], ["leitura", "Ajuste de modelos com LoRA", "https://huggingface.co/docs/peft/package_reference/lora"]],
  [["ia", "Modelos multimodais e inferência"]],
  [["leitura", "Princípios de confiabilidade e recuperação", "https://learn.microsoft.com/en-us/azure/well-architected/reliability/principles"]],
  [["arq", "Capacidade e sistemas distribuídos"]],
  [["leitura", "Avaliação contínua em .NET", "https://learn.microsoft.com/en-us/dotnet/ai/evaluation/libraries"]],
  [["arq", "Comunicação e adoção de arquitetura"]],
  [["arq", "System design e trade-offs"]],
  [["leitura", "Apresentação de arquitetura com C4", "https://c4model.com/"]],
];
export const MODULOS: Modulo[] = referencias.flatMap((fontes, i) => Array.from({ length: 4 }, (_, semana) => {
  const [formacao, titulo, url] = fontes[fontes.length > 1 && semana >= 2 ? 1 : 0];
  const n = i * 4 + semana + 1;
  return { id: `plano12-fonte-${n}`, formacao, titulo: `Semana ${n} · ${titulo}`, assunto: `plano12-m${i + 1}`, minutos: 90, url, curso: formacao === "alura" ? titulo : undefined };
}));
export const fonteDe = (m: Modulo) => m.fonte ?? FORMACOES[m.formacao].fonte;
export const fonteCurtaDe = (m: Modulo) => m.fonte ?? FORMACOES[m.formacao].curto;
export const urlDe = (m: Modulo) => m.url ?? FORMACOES[m.formacao].url;
export const cursoDe = (m: Modulo) => m.curso ?? FORMACOES[m.formacao].fonte;
