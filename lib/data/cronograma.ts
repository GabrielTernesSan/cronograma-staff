import { addDias, addMeses, fmtMesAno, paraData } from "../datas";
import type { Destino, Marco, Material, Pilar, Trimestre } from "../types";

// Trilha de AI Engineer recomeçada em 30/11/2026 (segunda). Mudar aqui recalcula todas as datas.
export const INICIO = "2026-11-30";
// Tarefa maior que isso vira sessões; casa com as partes de 30 min da grade semanal.
export const SESSAO_MIN = 30;
/** Primeiro e último dia do mês n do plano (mês 1 = 30/11 a 29/12). */
export const inicioMes = (n: number) => addMeses(INICIO, n - 1);
export const fimMes = (n: number) => addDias(addMeses(INICIO, n), -1);
export const periodo = (deMes: number, ateMes: number) => `${fmtMesAno(inicioMes(deMes))} – ${fmtMesAno(fimMes(ateMes))}`;

export const PILARES: Record<Pilar, { titulo: string; cor: string }> = {
  ia: { titulo: "IA Engineering", cor: "text-measure" },
  arquitetura: { titulo: "Arquitetura & Plataforma", cor: "text-accent" },
  ingles: { titulo: "Inglês", cor: "text-decisao" },
  carreira: { titulo: "Carreira & mudança", cor: "text-warn" },
};

export const ROTA = [
  { codigo: "GRU", quando: "hoje", texto: "trabalhando no Brasil" },
  { codigo: "REMOTO", quando: "mês 24", texto: "AI Engineer em USD/EUR" },
  { codigo: "EU", quando: "mês 36", texto: "Blue Card ou Tech Visa" },
] as const;

// dow: dia da semana do JS (0 = domingo). A semana começa na quarta e fecha no domingo.
// Cada dia é dividido em partes com horas próprias, para marcar o dia pela metade.
// fonte diz de onde o painel Hoje puxa as tarefas da trilha para a parte:
// teoria/pratica = do pilar; tudo = qualquer tarefa do pilar; lab = laboratório; fixo = só o texto.
export type Fonte = "teoria" | "pratica" | "tudo" | "lab" | "fixo";
export type Parte = { horas: number; texto: string; pilar?: Pilar; fonte: Fonte };
const dia = (dia: string, dow: number, pilares: Pilar[], partes: Parte[]) => ({ dia, dow, pilares, partes, horas: partes.reduce((t, p) => t + p.horas, 0) });
export const SEMANA = [
  dia("qua", 3, ["ia"], [{ horas: 1, texto: "IA: teoria do assunto do mês (Formação IA do Branas ou AI Engineering da Chip Huyen quando cobrirem o tema)", pilar: "ia", fonte: "teoria" }]),
  dia("qui", 4, ["ingles", "carreira", "arquitetura"], [{ horas: 0.5, texto: "Listening: podcast ou palestra técnica em inglês", pilar: "ingles", fonte: "fixo" }, { horas: 0.5, texto: "Carreira: portfólio, LinkedIn, entrevistas e documentos", pilar: "carreira", fonte: "tudo" }, { horas: 0.5, texto: "Arquitetura: prática do assunto do mês", pilar: "arquitetura", fonte: "pratica" }]),
  dia("sex", 5, ["ia"], [{ horas: 1, texto: "IA e ML: teoria do assunto do mês (Python, fundamentos de ML, LLMs)", pilar: "ia", fonte: "teoria" }, { horas: 0.5, texto: "IA: prática do assunto do mês", pilar: "ia", fonte: "pratica" }]),
  dia("sáb", 6, ["arquitetura"], [{ horas: 1, texto: "Arquitetura: teoria do assunto do mês (Formação Arquitetura do Branas, System Design do Fidelis e DDIA quando cobrirem o tema)", pilar: "arquitetura", fonte: "teoria" }, { horas: 1, texto: "Laboratório do mês: entrega de IA com decisão de arquitetura", pilar: "arquitetura", fonte: "lab" }]),
  dia("dom", 0, ["ingles", "arquitetura"], [{ horas: 1, texto: "Leitura e escrita técnica em inglês: ler um artigo da trilha e resumir em inglês", pilar: "ingles", fonte: "tudo" }, { horas: 0.5, texto: "Arquitetura: teoria do assunto do mês", pilar: "arquitetura", fonte: "teoria" }, { horas: 0.5, texto: "Fechar a semana e planejar a próxima", fonte: "fixo" }]),
];
export type DiaSemana = (typeof SEMANA)[number];

// Dias de estudo fora da grade, por data (exceções pontuais). Contam na fila, na grade da semana e na ofensiva.
export const DIAS_EXTRAS: Record<string, DiaSemana> = {};
/** Dia de estudo de uma data: exceção do dia, senão a grade semanal; undefined em dia livre. */
export const diaDeEstudo = (iso: string): DiaSemana | undefined => DIAS_EXTRAS[iso] ?? SEMANA.find(d => d.dow === paraData(iso).getDay());
/** Dias de estudo da semana que começa na segunda segIso, em ordem (seg → dom). */
export const diasDaSemana = (segIso: string) => Array.from({ length: 7 }, (_, i) => diaDeEstudo(addDias(segIso, i))).filter((d): d is DiaSemana => !!d);
export const META_SEMANA = 6; // horas marcadas para a semana contar na ofensiva
export const DURACAO_MESES = 36;
export const RITMO_NOTA = "8h por semana, de quarta a domingo, com IA e Arquitetura no centro: IA na quarta e na sexta (cerca de 3h), Arquitetura na quinta, no sábado e no domingo (cerca de 3h, com o laboratório de sábado juntando as duas), 1h30 de inglês e 30 min de carreira. Segunda e terça ficam livres. O inglês começa sem conversação (listening, leitura e escrita); quando houver aula ou parceiro, os 30 min de listening da quinta viram conversação. Dia perdido não é reposto: a próxima sessão começa da tarefa pendente seguinte, e o cronograma inteiro anda junto. A semana conta na ofensiva com 6h ou mais marcadas. Estudo técnico pode adiantar (até um mês à frente do item mais atrasado); tarefas de carreira e mudança só entram a partir do mês delas, porque dependem de vaga, contrato e visto de verdade. No domingo, se não houver assunto de inglês, a hora vira ler uma leitura da trilha e resumir em inglês. O ano 1 é o mais denso e tende a fechar algumas semanas depois do calendário; a folga dos anos 2 e 3 compensa.";

export const MERCADO_DADOS = [
  "Python (59–71% das vagas) e LLMs (63–66%) são o mínimo. Evals aparecem em 56% das vagas de AI Engineer e agentes em 50%; RAG (26–40%) já é tratado como básico, não como diferencial.",
  "Fine-tuning aparece em cerca de 26% das vagas e PyTorch em 23–33%. O que se cobra é saber quando treinar e quando não treinar, não treinar modelo base.",
  "Ferramentas que se repetem: LangGraph, OpenAI Agents SDK, Claude Agent SDK, MCP (novo nas vagas em 2026), FastAPI, pgvector/Qdrant, Hugging Face, vLLM, Langfuse/LangSmith e OpenTelemetry.",
  "Cloud: AWS em 37% das vagas, Azure em 33% e GCP em 25%. Docker, CI/CD, observabilidade e custo e latência aparecem como requisito de produção.",
  "O prêmio salarial está em arquitetura e plataforma: sistemas distribuídos, streaming e plataformas de dados pagam mais que RAG ou LangChain isolados. A mediana pede 5 anos de experiência; só 1–6% das vagas são júnior e 18% são Staff/Lead.",
];
export const MERCADO_LEITURA = [
  "Quem contrata quer ver produto de IA em produção: escala, latência e custo medidos, um harness de eval que pegou bug real e histórias de falha com causa raiz. Projeto de tutorial não conta.",
  "AI Engineer que também defende arquitetura (trade-offs, consistência, filas, custo, segurança) é mais raro que quem só monta RAG. É o que separa sênior de pleno nessas vagas e o caminho para AI Architect ou Staff.",
  "Empresas europeias tradicionais (banco, seguro, indústria, governo) precisam pôr IA em produção com auditoria e AI Act, muitas vezes sobre legado .NET e Azure. É um nicho bom e menos disputado que startup americana.",
  "Título-alvo: Senior AI Engineer ou AI Platform Engineer (Python, LLM, AWS ou Azure). AI Architect ou Staff vem depois, já lá fora.",
];
export const MERCADO_FONTES = [
  ["AI Engineer Roadmap 2026: 390 vagas", "https://dev.to/ali_82f3409ed625e8ba8515b/ai-engineer-roadmap-2026-what-390-job-postings-actually-require-3jdo"],
  ["AI Engineer skills: 3.449 vagas", "https://dev.to/gnana_6392e836fd500a957dc/ai-engineer-skills-companies-want-in-2026-3449-posting-analysis-5f9l"],
  ["KORE1 — AI Engineer job description 2026", "https://www.kore1.com/ai-engineer-job-description/"],
  ["beon.tech — AI Engineer job description 2026", "https://beon.tech/blog/ai-engineer-job-description/"],
  ["KORE1 — Senior SWE glut and AI infra drought", "https://kore1.com/senior-swe-glut-ai-infra-drought-2026/"],
  ["Embaixada da Alemanha — EU Blue Card 2026", "https://www.germany.info/resource/blob/2435484/ffe411670fb3aa496edfb1a77e7136f2/eu-blue-card-data.pdf"],
  ["Kroes Advocaten — Highly skilled migrant 2026", "https://www.kroesadvocaten.nl/en/highly-skilled-migrant-salary-threshold-2026/"],
] as const;

export const DESTINOS: Destino[] = [
  { pais: "Alemanha", via: "EU Blue Card (TI)", minimo: "€45.934/ano", pros: "Aceita 3+ anos de experiência em TI nos últimos 7 sem diploma; Berlim funciona em inglês", contras: "Alemão pesa fora de Berlim; burocracia" },
  { pais: "Holanda", via: "Highly Skilled Migrant", minimo: "€5.942/mês (30+)", pros: "Processo rápido via empresa patrocinadora; muito inglês", contras: "Moradia cara e difícil" },
  { pais: "Portugal", via: "Tech Visa / procura de trabalho", minimo: "—", pros: "Idioma, comunidade brasileira grande, porta para a UE", contras: "Salários baixos; regras para CPLP apertaram em 2026" },
  { pais: "Plano B", via: "Remoto do Brasil", minimo: "—", pros: "Moeda forte sem mudar; vira reserva", contras: "Não resolve a saída; atenção a impostos PJ" },
];
export const DESTINOS_NOTA = "Mínimos brutos de 2026 exigidos para o visto. Sobem todo janeiro; o laboratório M25 manda conferir de novo nas fontes oficiais.";

export const materiais: Material[] = [
  { id: "material-ia", tipo: "curso", titulo: "Formação em Inteligência Artificial — Rodrigo Branas", descricao: "Início no mês 1. Conteúdo público confirmado: LLMs, harness, context engineering, rules, skills, MCP, spec-driven development, agentes, RAG e memória. Acompanha as teorias de IA de quarta e sexta.", url: "https://www.branas.io/formacoes/inteligencia-artificial" },
  { id: "material-arq", tipo: "curso", titulo: "Formação em Arquitetura de Software — Rodrigo Branas", descricao: "Início no mês 1, em paralelo com IA. A página pública lista automação de testes, refactoring, hexagonal, Clean Architecture, DDD, microservices, eventos, CQRS, APIs e infraestrutura. Acompanha as teorias de arquitetura de sábado e domingo.", url: "https://www.branas.io/formacoes/arquitetura-de-software" },
  { id: "material-huyen", tipo: "livro", titulo: "AI Engineering — Chip Huyen", descricao: "Livro-base do pilar de IA (O'Reilly, 2025): avaliação, prompt, RAG, agentes, fine-tuning, dados, inferência e arquitetura de aplicações com foundation models. Ler um capítulo por assunto correspondente da trilha nos anos 1 e 2.", url: "https://www.oreilly.com/library/view/ai-engineering/9781098166298/" },
  { id: "material-fidelis", tipo: "livro", titulo: "System Design — Matheus Fidelis", descricao: "Leitura contínua desde o mês 1 e base para as entrevistas de system design do ano 2. Cobre rede, storage, CAP/PACELC, dados, cache, mensageria, escala, resiliência, observabilidade e capacidade.", url: "https://fidelissauro.dev/system-design-sumario/" },
  { id: "material-richards-ford", tipo: "livro", titulo: "Fundamentals of Software Architecture — Mark Richards e Neal Ford", descricao: "Leitura contínua a partir do mês 1, junto com Fundamentos de arquitetura. Base de características arquiteturais, estilos, modularidade e trade-offs; volte ao capítulo de cada estilo quando ele aparecer na trilha.", url: "https://fundamentalsofsoftwarearchitecture.com/" },
  { id: "material-ddia", tipo: "livro", titulo: "Designing Data-Intensive Applications — Martin Kleppmann", descricao: "Leitura contínua a partir do mês 7 (filas e workflows), central nos meses 10 e 13–16: replicação, particionamento, transações, consistência e streaming. É a base de sistemas distribuídos que as vagas de IA pagam a mais.", url: "https://dataintensive.net/" },
  { id: "material-karpathy", tipo: "curso", titulo: "Neural Networks: Zero to Hero — Andrej Karpathy", descricao: "Série em vídeo que constrói de backpropagation até um GPT em Python. Acompanha a base de ML: micrograd no mês 8, makemore no mês 10 e o GPT no mês 11.", url: "https://karpathy.ai/zero-to-hero.html" },
  { id: "material-akita", tipo: "livro", titulo: "Competente o Suficiente — Fabio Akita", descricao: "Livro gratuito de 2026 sobre IA na prática: o que é, se funciona, como ler benchmarks, riscos de dar acesso a agentes e o impacto no emprego. Ler em paralelo nos meses 1–6; a Parte V entra no M12.", url: "https://ailair.akitaonrails.com/book/" },
  { id: "material-ingles", tipo: "hábito", titulo: "Inglês falado e escrito", descricao: "1h30 por semana com horário próprio: 30 min de listening na quinta e 1h de leitura e escrita no domingo, mais READMEs, ADRs e posts em inglês. Conversação entra quando houver professor ou parceiro. Meta B2+ no mês 10, C1 em entrevista no ano 3." },
  { id: "material-nivel", tipo: "teste", titulo: "Teste de nível de inglês", descricao: "EF SET ou equivalente no mês 1, no mês 11 e no ano 3. A nota entra como evidência; não depende de impressão." },
  { id: "material-cert", tipo: "opcional", titulo: "Certificação de cloud (AWS ou Azure)", descricao: "AWS Solutions Architect Associate ou Azure AI Engineer são opcionais depois de prática suficiente; ajudam a passar filtro de RH, mas não substituem projeto em produção, decisão e evidência." },
];

const base = (n: number): Marco[] => [
  { id: `t${n}-decisao`, texto: "Registrar decisões, trade-offs e evidências do trimestre.", pilar: "geral" },
  { id: `t${n}-ingles`, texto: "Publicar em inglês o resumo do trimestre (README, post ou vídeo).", pilar: "ingles" },
  // IA muda rápido: a cada trimestre o próprio roadmap é revisado contra o mercado.
  { id: `t${n}-revisao`, texto: "Revisar o roadmap: ler 20 vagas atuais de AI Engineer, atualizar ferramentas, assuntos e links dos próximos 3 meses e registrar o que mudou.", pilar: "geral" },
];
const trimestre = (n: number, tema: string, dependencias: string, marco?: string, extra: string[] = []): Trimestre => ({
  id: `t${n}`, rotulo: `T${n}`, periodo: `meses ${(n - 1) * 3 + 1}–${n * 3}`, tema, meses: [(n - 1) * 3 + 1, (n - 1) * 3 + 2, n * 3], marco, dependencias,
  marcos: [...base(n), ...extra.map((texto, i) => ({ id: `t${n}-x${i + 1}`, texto, pilar: "carreira" as const }))],
});
export const trimestres = [
  trimestre(1, "LLMs em Python, arquitetura e busca semântica", "Nenhuma: IA e arquitetura começam juntas.", undefined, ["Teste de nível de inglês feito e nota registrada.", "Repositório público criado com README em inglês."]),
  trimestre(2, "RAG, evals e agentes com aprovação", "Usa API, ADRs e busca semântica do T1.", undefined, ["LinkedIn e GitHub em inglês com título-alvo AI Engineer."]),
  trimestre(3, "Agentes, evals calibrados e segurança", "Usa RAG, eval no CI e MCP do T2.", undefined, ["6 histórias STAR em inglês com números reais."]),
  trimestre(4, "Escala, transformers e Integrador I", "Consolida o ano.", "Marco ano 1", ["Inglês B2+ comprovado em teste.", "5 candidaturas remotas de calibragem com perguntas anotadas."]),
  trimestre(5, "Fine-tuning, serving e sistemas distribuídos", "Parte do Integrador I."),
  trimestre(6, "LLMOps, agentes avançados e Integrador II", "Requer evals, observabilidade e segurança.", undefined, ["Um PR aceito em projeto open source de IA."]),
  trimestre(7, "Entrevistas de AI Engineer e busca ativa", "Usa portfólio e integradores.", undefined, ["Pipeline com 3 a 5 candidaturas qualificadas por semana."]),
  trimestre(8, "Contrato remoto e preparação da saída", "Depende de processo seletivo em andamento.", "Marco ano 2 · contrato remoto", ["Contrato remoto internacional assinado.", "Reserva para 12 meses do destino em andamento."]),
  trimestre(9, "Visto, governança de IA e idioma", "Usa documentos e destino do T8."),
  trimestre(10, "Legado com IA, comunicação e oferta", "Processos com relocation em andamento.", undefined, ["Oferta com visto assinada."]),
  trimestre(11, "Modelos abertos, visto e saída fiscal", "Depende da oferta do T10.", undefined, ["Visto aprovado."]),
  trimestre(12, "Chegada e próximo nível", "Mudança concluída.", "Marco ano 3 · mudança", ["Morando fora com visto de trabalho."]),
];
