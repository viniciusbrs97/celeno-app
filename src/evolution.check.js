// node src/evolution.check.js — sai em silêncio se tudo bate.
import assert from 'node:assert/strict';

import { chartSeries, defaultPen, penOf, period, reduction } from './evolution.js';
import { KEPT } from './format.js';

// Dois lançamentos fora de ordem: o primeiro sem caneta.
const november = { date: '2026-11-01', weightKg: 94.5, bmi: 34.7, penBrand: 'Ozempic', penDoseMg: 0.5 };
const october = { date: '2026-10-01', weightKg: 98, bmi: 36.0, penBrand: null, penDoseMg: null };
const pens = [{ id: 3, name: 'Ozempic', concentrations: [0.25, 0.5, 1] }];

const [weight, bmi, dose] = chartSeries([november, october]);
assert.deepEqual([weight.name, bmi.name, dose.name], ['Peso (kg)', 'IMC', 'Dose (mg)']);
assert.deepEqual(weight.data.map((point) => point.x), ['2026-10-01', '2026-11-01']);
assert.deepEqual(weight.data.map((point) => point.y), [98, 94.5]);
assert.deepEqual(bmi.data.map((point) => point.y), [36.0, 34.7]);
assert.deepEqual(dose.data.map((point) => point.y), [null, 0.5]);

// Sem nenhuma dose, a série da dose sai: nem eixo nem legenda vazios no gráfico.
assert.deepEqual(chartSeries([october]).map((series) => series.name), ['Peso (kg)', 'IMC']);

// Com menos de dois lançamentos não há redução: a tela mostra o travessão.
assert.equal(reduction([]), null);
assert.equal(reduction([november]), null);
assert.deepEqual(reduction([november, october]), { weightKg: -3.5, bmi: -1.3 });

// O formulário novo abre com a última caneta usada, se ela ainda está no cadastro.
assert.deepEqual(defaultPen([november, october], pens), { penId: 3, doseMg: 0.5 });
assert.equal(defaultPen([november, october], []), null);
assert.equal(defaultPen([october], pens), null);
assert.deepEqual(defaultPen([november, october], [{ id: 3, name: 'OZEMPIC', concentrations: [1] }]), { penId: 3, doseMg: null });

// O período do relatório: a primeira e a última data; sem lançamento, nada.
assert.equal(period([]), null);
assert.deepEqual(period([november, october]), { from: '2026-10-01', to: '2026-11-01' });

// A caneta de um lançamento no formulário de edição: a do catálogo quando ela ainda tem aquela dose; senão a que
// ficou salva (KEPT), que o PUT não reescreve.
assert.deepEqual(penOf(october, pens), { penId: null, doseMg: null });
assert.deepEqual(penOf(november, pens), { penId: 3, doseMg: 0.5 });
assert.deepEqual(penOf(november, [{ id: 3, name: 'OZEMPIC', concentrations: [1] }]), { penId: KEPT, doseMg: null });
assert.deepEqual(penOf(november, []), { penId: KEPT, doseMg: null });
