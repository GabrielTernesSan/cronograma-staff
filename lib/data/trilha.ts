import type { Assunto, Leitura } from "../types";
import { fonteDe, MIN_LEITURA, MODULOS, urlDe } from "./cursos";
import { plano } from "./plano";
export const assuntos: Assunto[] = plano.map(([mes, titulo, semanas, entrega]) => {
 const id = `plano12-m${mes}`;
 return { id, mes, pilar: mes === 8 || mes === 11 || mes === 15 || mes === 22 || mes === 23 || mes === 31 || mes === 32 ? "cloud" : mes === 1 || mes === 7 || mes === 12 || mes === 13 || mes === 14 || mes === 24 || mes === 25 || mes === 26 || mes === 27 || mes >= 34 ? "arquitetura" : "ia", titulo, resumo: entrega,
  subtopicos: semanas.map((texto, i) => ({ id: `${id}-s${i+1}`, texto: `S${String((mes-1)*4+i+1).padStart(2,"0")} · ${texto}` })),
  leituras: MODULOS.filter(m => m.assunto === id).map(m => ({ id: m.id, titulo: m.titulo, fonte: fonteDe(m), url: urlDe(m), tipo: m.formacao === "leitura" ? "doc" : "curso", minutos: m.minutos, curso: true })),
  pratica: { id: `${id}-p`, texto: entrega }, horasPratica: 0 };
});
export const assuntosDoMes = (mes: number) => assuntos.filter(x => x.mes === mes);
export const minLeitura = (l: Leitura) => l.minutos ?? MIN_LEITURA[l.tipo];
export const ehVideoCurso = (l: Leitura) => !!l.curso && (l.tipo === "vídeo" || l.tipo === "curso");
export const obrigatorias = (x: Assunto) => x.leituras.filter(l => !l.opcional);
export const opcionais = (x: Assunto) => x.leituras.filter(l => l.opcional);
export const horasTeoria = (x: Assunto) => Math.round(obrigatorias(x).reduce((t,l) => t + minLeitura(l),0)/30)/2;
export const horasPratica = (x: Assunto) => x.horasPratica ?? 0;
