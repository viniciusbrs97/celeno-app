/**
 * A evolução do paciente, sem Vue: as séries do gráfico, a redução no período e a caneta que o formulário
 * sugere. `node src/evolution.check.js` testa.
 */

/** Os lançamentos em ordem de data: a API já manda assim, mas a conta não depende disso. */
export const byDate = (followUps) => [...followUps].sort((first, second) => first.date.localeCompare(second.date));

const oneDecimal = (value) => Number(value.toFixed(1));

/** As três séries do gráfico, cada ponto { x: data, y }; a dose é null onde não houve caneta. */
export const chartSeries = (followUps) => {
  const ordered = byDate(followUps);
  const pointsOf = (valueOf) => ordered.map((followUp) => ({ x: followUp.date, y: valueOf(followUp) }));
  return [
    { name: 'Peso (kg)', data: pointsOf((followUp) => followUp.weightKg) },
    { name: 'IMC', data: pointsOf((followUp) => followUp.bmi) },
    { name: 'Dose (mg)', data: pointsOf((followUp) => followUp.penDoseMg) }
  ];
};

/** Último menos primeiro, por data, com uma casa: { weightKg, bmi }. Com menos de dois lançamentos, null. */
export const reduction = (followUps) => {
  if (followUps.length < 2) return null;
  const ordered = byDate(followUps);
  const first = ordered[0];
  const last = ordered.at(-1);
  return { weightKg: oneDecimal(last.weightKg - first.weightKg), bmi: oneDecimal(last.bmi - first.bmi) };
};

/** A caneta e a dose do último lançamento que teve caneta, achadas no cadastro pela marca: { penId, doseMg }.
 * A marca fora do cadastro dá null; a dose fora da caneta dá { penId, doseMg: null }. */
export const defaultPen = (followUps, pens) => {
  const last = byDate(followUps).filter((followUp) => followUp.penBrand).at(-1);
  if (!last) return null;
  const brand = last.penBrand.toLocaleLowerCase('pt-BR');
  const pen = pens.find((candidate) => candidate.brand.toLocaleLowerCase('pt-BR') === brand);
  if (!pen) return null;
  if (!pen.dosesMg.includes(last.penDoseMg)) return { penId: pen.id, doseMg: null };
  return { penId: pen.id, doseMg: last.penDoseMg };
};

/** O período do relatório: a primeira e a última data, { from, to }; sem lançamento, null. */
export const period = (followUps) => {
  if (!followUps.length) return null;
  const ordered = byDate(followUps);
  return { from: ordered[0].date, to: ordered.at(-1).date };
};
