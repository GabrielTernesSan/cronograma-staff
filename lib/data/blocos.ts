import type { Laboratorio } from "../types";
import { plano } from "./plano";
export const CONTEXTO = "Uma central de suporte em ASP.NET Core começa com regras simples, depois consulta procedimentos, responde com fontes e sugere ações. Use dados sintéticos ou públicos em um único repositório.";
export const CONTEXTO_CARREIRA = CONTEXTO;
export const laboratorios: Laboratorio[] = plano.map(([mes, titulo, semanas, entrega]) => {
 const id = `plano12-lab-${mes}`;
 return { id, mes, titulo, fase: `Fase ${Math.ceil(mes/3)}`, tipo: mes % 12 === 0 ? "projeto-integrador" : "laboratorio", pilares: [mes === 8 || mes === 11 || mes === 15 || mes === 22 || mes === 23 || mes === 31 || mes === 32 ? "cloud" : mes === 1 || mes === 7 || mes === 12 || mes === 13 || mes === 14 || mes === 24 || mes === 25 || mes === 26 || mes === 27 || mes >= 34 ? "arquitetura" : "ia"], problema: CONTEXTO, contexto: CONTEXTO, objetivo: entrega,
 preRequisitos: [mes === 1 ? "Experiência com C#; diagnosticar lacunas na primeira semana." : "Entrega do ciclo anterior."], requisitosFuncionais: [entrega], requisitosNaoFuncionais: ["Execução reproduzível, falha conhecida e decisão registrada."], tecnologias: ["C#", "ASP.NET Core", "PostgreSQL", "xUnit"], alternativas: ["Registrar as alternativas e o trade-off no ADR."],
 atividades: semanas.map((texto,i) => ({ id: `${id}-s${i+1}`, texto: `S${String((mes-1)*4+i+1).padStart(2,"0")} · ${texto}` })), usoIa: "Escreva hipótese e teste antes de pedir ajuda; mantenha o gabarito sob controle humano.", validacaoIa: "Revise a implementação e valide com exemplos reproduzíveis.", criterios: ["Demonstre a entrega e explique uma falha conhecida sem consultar as notas.", "Classifique como pronto, precisa de reforço ou bloqueado."],
 evidencias: [{ id: `${id}-e1`, label: "Entrega e resultado", prova: "Link, comando, resultado observado e erro encontrado" }, { id: `${id}-e2`, label: "Decisão e próximo passo", prova: "ADR, limitação e próxima decisão" }], entregaveis: [entrega, "README, teste ou avaliação reproduzível e ADR quando houver decisão de arquitetura"] };
});
export const laboratorioById = new Map(laboratorios.map(l => [l.id,l]));
