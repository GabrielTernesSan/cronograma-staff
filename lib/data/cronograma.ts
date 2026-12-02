import { addDias, fmtMesAno, paraData } from "../datas";
import type { Destino, Marco, Material, Pilar, Trimestre } from "../types";

// Início na primeira segunda-feira do plano; mudar aqui recalcula as datas.
export const INICIO = "2026-11-30";
// Tarefa maior que isso vira sessões; casa com as partes de 30 min da grade semanal.
export const SESSAO_MIN = 30;
// Cada ciclo tem quatro semanas; as demais quatro semanas do ano são reserva.
const mesesAte = (n: number) => n * 28 + Math.floor(n / 12) * 28;
/** Primeiro e último dia do ciclo n. */
export const inicioMes = (n: number) => addDias(INICIO, mesesAte(n - 1));
export const fimMes = (n: number) => addDias(inicioMes(n), 27);
export const inicioAnoDoCiclo = (mes: number) => inicioMes(Math.floor((mes - 1) / 12) * 12 + 1);
export const DURACAO_MESES = 36;
export const FIM_ATIVO = fimMes(DURACAO_MESES);
export const FIM_RESERVA = addDias(FIM_ATIVO, 28);
export const fimReserva = (ano: number) => addDias(fimMes(ano * 12), 28);
export const emReserva = (iso: string) => [1, 2, 3].some(ano => iso > fimMes(ano * 12) && iso <= fimReserva(ano));
export const fimReservaDaData = (iso: string) => [1, 2, 3].map(fimReserva).find(fim => iso <= fim && emReserva(iso));
export const periodo = (deMes: number, ateMes: number) => `${fmtMesAno(inicioMes(deMes))} – ${fmtMesAno(fimMes(ateMes))}`;

export const PILARES: Record<Pilar, { titulo: string; cor: string }> = {
  arquitetura: { titulo: "Arquitetura", cor: "text-accent" },
  ia: { titulo: "IA Engineering", cor: "text-measure" },
  cloud: { titulo: "Cloud", cor: "text-ok" },
  ingles: { titulo: "Inglês", cor: "text-decisao" },
  carreira: { titulo: "Carreira & mudança", cor: "text-warn" },
};

export const ROTA = [
  { codigo: "Ano 1", quando: "M1–M12", texto: "API, RAG, avaliação e operação" },
  { codigo: "Ano 2", quando: "M13–M24", texto: "Sistemas distribuídos e engenharia de IA" },
  { codigo: "Ano 3", quando: "M25–M36", texto: "Evolução de plataforma, escala e liderança" },
] as const;

// dow: dia da semana do JS (0 = domingo). A semana começa na quarta e fecha no domingo.
// Cada dia é dividido em partes com horas próprias, para marcar o dia pela metade.
// fonte diz de onde o painel Hoje puxa as tarefas da trilha para a parte:
// curso = próximo módulo da fila de cursos (Branas/Alura), de qualquer pilar; sem curso pendente, volta ao pilar da parte.
// teoria/pratica = do pilar; tudo = qualquer tarefa do pilar; lab = laboratório; fixo = só o texto.
export type Fonte = "curso" | "teoria" | "pratica" | "tudo" | "lab" | "fixo";
// tambem: outro pilar aceito na parte (a carreira usa o domingo enquanto a hora da quinta vai para os cursos).
export type Parte = { horas: number; texto: string; pilar?: Pilar; tambem?: Pilar; fonte: Fonte };
const dia = (dia: string, dow: number, pilares: Pilar[], partes: Parte[]) => ({ dia, dow, pilares, partes, horas: partes.reduce((t, p) => t + p.horas, 0) });
export const SEMANA = [
 dia("qua", 3, ["arquitetura", "ingles"], [{ horas: 1, texto: "Estudo dirigido: fonte da etapa e pergunta da semana", pilar: "arquitetura", fonte: "curso" }, { horas: 1, texto: "Inglês: escrever em inglês o README ou ADR da semana, ou praticar conversação técnica", pilar: "ingles", fonte: "fixo" }]),
 dia("qui", 4, ["arquitetura"], [{ horas: 0.5, texto: "Estudo dirigido: conceito, aplicação e hipótese", pilar: "arquitetura", fonte: "curso" }, { horas: 1, texto: "Construção da entrega semanal", fonte: "lab" }]),
 dia("sex", 5, ["arquitetura"], [{ horas: 1.5, texto: "Construção da entrega semanal", fonte: "lab" }]),
 dia("sáb", 6, ["arquitetura"], [{ horas: 1.5, texto: "Construção da entrega semanal", fonte: "lab" }, { horas: 0.5, texto: "Validação da entrega", fonte: "lab" }]),
 dia("dom", 0, ["arquitetura"], [{ horas: 1, texto: "Validação: testes, erros, custo e latência", fonte: "lab" }, { horas: 1, texto: "Revisão ativa e planejamento; revisitar após 1, 7 e 21 dias", fonte: "lab" }]),
];
export type DiaSemana = (typeof SEMANA)[number];

// Dias de estudo fora da grade, por data (exceções pontuais). Contam na fila, na grade da semana e na ofensiva.
export const DIAS_EXTRAS: Record<string, DiaSemana> = {};
/** Dia de estudo de uma data: exceção do dia, senão a grade semanal; undefined em dia livre. */
export const diaDeEstudo = (iso: string): DiaSemana | undefined => DIAS_EXTRAS[iso] ?? SEMANA.find(d => d.dow === paraData(iso).getDay());
/** Dias de estudo da semana que começa na segunda segIso, em ordem (seg → dom). */
export const diasDaSemana = (segIso: string) => Array.from({ length: 7 }, (_, i) => diaDeEstudo(addDias(segIso, i))).filter((d): d is DiaSemana => !!d);
export const META_SEMANA = 6; // horas marcadas para a semana contar na ofensiva
export const RITMO_NOTA = "9h por semana: 1h30 de estudo dirigido, 4h de construção, 1h30 de validação, 1h de revisão e 1h de inglês. Revise em 1, 7 e 21 dias. A quarta semana consolida a entrega; use as quatro semanas restantes do ano como reserva. Se perder uma semana, retome pela entrega pendente.";

export const MERCADO_DADOS = [
  "IA virou requisito básico: aparece em 42% das descrições de vaga de software em 2026, contra 8% em 2022.",
  "O mercado sênior se dividiu. Generalista full-stack sênior enfrenta buscas longas; especialista em infraestrutura e plataforma de IA continua escasso.",
  "Fora dos laboratórios de fronteira, quase ninguém treina modelo base. O trabalho está em avaliações, recuperação (RAG), agentes, observabilidade e custo.",
  "Quem contrata quer ver um produto pequeno entregue de ponta a ponta, medido contra uma baseline, com escolhas de modelo, custo e arquitetura defendidas. Evals são tratados como os testes unitários da IA.",
  "Plataforma, DevOps e segurança ganharam demanda com a IA; contratação de júnior encolheu.",
];
export const MERCADO_LEITURA = [
  "O trabalho do sênior sai de escrever código para especificar, delegar a agentes, verificar e assinar embaixo. Quem define critério de aceite e eval vale mais do que quem digita rápido.",
  "Com menos júniores sendo formados, sêniores de verdade ficam mais raros em 2028–2029. Isso favorece quem chegar lá com evidência pública.",
  "Empresas europeias tradicionais (banco, seguro, indústria, governo) rodam muito .NET e Azure e precisam pôr IA em produção com auditoria e AI Act. É um nicho bom para esse perfil e menos disputado que AI engineer de startup americana.",
  "Título-alvo: Senior Software Engineer (AI Platform) ou Senior Backend Engineer (.NET, Azure, LLM). Arquiteto vem depois, já lá fora.",
];
export const MERCADO_FONTES = [
  ["CoderCops — Software engineer job market 2026", "https://blog.codercops.com/blog/software-engineer-job-market-2026-data"],
  ["KORE1 — Senior SWE glut and AI infra drought", "https://kore1.com/senior-swe-glut-ai-infra-drought-2026/"],
  ["Hiring AI engineers in 2026", "https://www.callmissed.com/blog/hiring-ai-engineers-2026"],
  ["How to get an AI engineer job in 2026", "https://www.louisbouchard.ai/what-i-look-for-when-hiring-ai-engineers/"],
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

export const materiais: Material[] = [];
export const trimestres: Trimestre[] = ["Aplicação e fundamentos de IA", "Recuperação, avaliação e segurança", "Operação e automação", "Profundidade técnica e portfólio", "Arquitetura, eventos e operação", "Segurança, dados e modelos", "Avaliação, recuperação e ferramentas", "Serving, custos e integrador", "Arquitetura, migração e plataforma", "Governança e modelos", "Resiliência, capacidade e avaliação", "Liderança, comunicação e integrador"].map((tema, i) => ({ id: `plano12-t${i+1}`, rotulo: `Fase ${i+1}`, periodo: `semanas ${i*12+1}–${(i+1)*12}`, tema, meses: [i*3+1,i*3+2,i*3+3], dependencias: i ? "Parte da entrega da fase anterior." : "API e dados sintéticos.", marcos: [{ id: `plano12-t${i+1}-marco`, texto: "Demonstrar as entregas e registrar decisões e evidências da fase.", pilar: "geral" }] }));
