/**
 * A evolução do paciente, sem Vue: as séries do gráfico, a redução no período e a caneta que o formulário
 * sugere. `node src/evolution.check.js` testa.
 */
import { KEPT } from './format.js';

/** Os lançamentos em ordem de data: a API já manda assim, mas a conta não depende disso. */
export const byDate = (followUps) => [...followUps].sort((first, second) => first.date.localeCompare(second.date));

const oneDecimal = (value) => Number(value.toFixed(1));

/** As três séries do gráfico, cada ponto { x: data, y }; a dose é null onde não houve caneta. */
export const chartSeries = (followUps) => {
  const ordered = byDate(followUps);
  const pointsOf = (valueOf) => ordered.map((followUp) => ({ x: followUp.date, y: valueOf(followUp) }));
  const series = [
    { name: 'Peso (kg)', data: pointsOf((followUp) => followUp.weightKg) },
    { name: 'IMC', data: pointsOf((followUp) => followUp.bmi) }
  ];
  // Sem nenhuma caneta, a dose sairia como uma legenda e um eixo vazios.
  if (ordered.some((followUp) => followUp.penDoseMg)) {
    series.push({ name: 'Dose (mg)', data: pointsOf((followUp) => followUp.penDoseMg) });
  }
  return series;
};

/** Último menos primeiro, por data, com uma casa: { weightKg, bmi }. Com menos de dois lançamentos, null. */
export const reduction = (followUps) => {
  if (followUps.length < 2) return null;
  const ordered = byDate(followUps);
  const first = ordered[0];
  const last = ordered.at(-1);
  return { weightKg: oneDecimal(last.weightKg - first.weightKg), bmi: oneDecimal(last.bmi - first.bmi) };
};

/** A caneta e a dose do último lançamento que teve caneta, achadas entre as canetas pelo nome: { penId, doseMg }.
 * A marca fora do cadastro dá null; a dose fora da caneta dá { penId, doseMg: null }. */
export const defaultPen = (followUps, pens) => {
  const last = byDate(followUps).filter((followUp) => followUp.penBrand).at(-1);
  if (!last) return null;
  const brand = last.penBrand.toLocaleLowerCase('pt-BR');
  const pen = pens.find((candidate) => candidate.name.toLocaleLowerCase('pt-BR') === brand);
  if (!pen) return null;
  if (!pen.concentrations.includes(last.penDoseMg)) return { penId: pen.id, doseMg: null };
  return { penId: pen.id, doseMg: last.penDoseMg };
};

/** O período do relatório: a primeira e a última data, { from, to }; sem lançamento, null. */
export const period = (followUps) => {
  if (!followUps.length) return null;
  const ordered = byDate(followUps);
  return { from: ordered[0].date, to: ordered.at(-1).date };
};

/** A caneta de um lançamento no formulário de edição, { penId, doseMg }: a do catálogo, achada pelo nome, quando ela
 * ainda tem aquela dose; senão { penId: KEPT }, a que ficou salva, que o PUT não reescreve. */
export const penOf = (followUp, pens) => {
  if (!followUp.penBrand) return { penId: null, doseMg: null };
  const brand = followUp.penBrand.toLocaleLowerCase('pt-BR');
  const pen = pens.find((candidate) => candidate.name.toLocaleLowerCase('pt-BR') === brand);
  if (!pen?.concentrations.includes(followUp.penDoseMg)) return { penId: KEPT, doseMg: null };
  return { penId: pen.id, doseMg: followUp.penDoseMg };
};
