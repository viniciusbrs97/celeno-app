// node src/format.check.js — sai em silêncio se tudo bate.
import assert from 'node:assert/strict';

import {
  KEPT, ROUTES, accessLabel, brandLine, followUpPayload, formatConcentrations, formatDate, formatDateTime, formatDecimal,
  formatDoses,
  concentrationsProblem, concentrationsText, diseaseLabel, diseaseMatches, diseasePayload, inUseSentence, matchesFilter, medicationLabel, medicationPayload, newPasswordProblem, parseDecimal, passwordProblem,
  profilePayload, patientPayload, whatsappLink,
  doctorPayload, doctorStatusLabel, doctorWhatsappLink, shortName,
  feedbackPayload, feedbackSummary, ratingLabel, roleLabel
} from './format.js';

// O filtro das listas: pelo nome, sem diferença de maiúscula nem acento.
const patient = { name: 'Maria Souza' };
assert.ok(matchesFilter(patient, ''));
assert.ok(matchesFilter(patient, '  '));
assert.ok(matchesFilter(patient, 'mária'));
assert.ok(matchesFilter(patient, ' SOUZA '));
assert.ok(!matchesFilter(patient, 'ana'));
assert.ok(!matchesFilter({ name: 'Ana', email: 'maria@example.com' }, 'maria'));

// Número digitado com vírgula ou ponto; vazio ou inválido é null.
assert.equal(parseDecimal('94,5'), 94.5);
assert.equal(parseDecimal('1.65'), 1.65);
assert.equal(parseDecimal(' 1,65 '), 1.65);
assert.equal(parseDecimal(98), 98);
assert.equal(parseDecimal(''), null);
assert.equal(parseDecimal(null), null);
assert.equal(parseDecimal('abc'), null);

// Número na tela: vírgula e casas fixas; sem valor, o travessão.
assert.equal(formatDecimal(1.65, 2), '1,65');
assert.equal(formatDecimal(36, 1), '36,0');
assert.equal(formatDecimal(-3.5, 1), '-3,5');
assert.equal(formatDecimal(null, 1), '—');

assert.equal(formatDate('2026-12-23'), '23/12/2026');
assert.equal(formatDate(null), '—');

// O corpo do POST e do PUT do paciente.
// As doenças e as medicações vão pelos ids das listas.
assert.deepEqual(
  patientPayload({ name: ' Maria ', email: '', heightM: '1,65', diseaseIds: [], medicationIds: [], nutritionist: false }),
  { name: 'Maria', email: null, heightM: 1.65, diseaseIds: [], medicationIds: [], nutritionist: false }
);
assert.deepEqual(
  patientPayload({ name: 'Maria', email: ' Maria@Example.com ', heightM: '1.7', diseaseIds: [2, 1], medicationIds: [3],
                   nutritionist: true }),
  { name: 'Maria', email: 'Maria@Example.com', heightM: 1.7, diseaseIds: [2, 1], medicationIds: [3], nutritionist: true }
);

// A medicação: as concentrações digitadas separadas por ponto e vírgula. A caneta não manda via nem unidade (a API
// grava subcutânea, em mg); a geral sem concentração não manda unidade.
assert.deepEqual(
  medicationPayload({ category: 'general', name: ' Dipirona ', route: 'oral_drops', unit: 'mg/mL', concentrations: '500' }),
  { category: 'general', name: 'Dipirona', route: 'oral_drops', unit: 'mg/mL', concentrations: [500] }
);
assert.deepEqual(
  medicationPayload({ category: 'general', name: 'Hipoglós', route: 'topical', unit: 'mg', concentrations: '' }),
  { category: 'general', name: 'Hipoglós', route: 'topical', unit: null, concentrations: [] }
);
assert.deepEqual(
  medicationPayload({ category: 'pen', name: 'Ozempic', route: 'topical', unit: '%', concentrations: '0,25; 0,5;1;' }),
  { category: 'pen', name: 'Ozempic', route: null, unit: null, concentrations: [0.25, 0.5, 1] }
);
assert.equal(formatConcentrations({ unit: 'mg', concentrations: [0.25, 0.5, 1] }), '0,25 · 0,5 · 1 mg');
assert.equal(formatConcentrations({ unit: null, concentrations: [] }), '—');
assert.equal(formatDoses([0.5]), '0,5 mg');
// No formulário de edição, as concentrações voltam ao texto como números simples, que o medicationPayload lê de volta.
assert.equal(concentrationsText([0.25, 3, 1000]), '0,25; 3; 1000');
assert.deepEqual(
  medicationPayload({ category: 'general', name: 'Metformina', route: 'oral_tablets', unit: 'mg',
    concentrations: concentrationsText([500, 850, 1000]) }).concentrations,
  [500, 850, 1000]
);
assert.equal(formatConcentrations({ unit: 'mg', concentrations: [1000] }), '1.000 mg');
// O que a médica digita é lido como ela escreve: o ponto com três dígitos separa milhar ('1.000', como a lista
// mostra); o que não é número não some calado, recusa o formulário.
const general = (concentrations) => medicationPayload({ category: 'general', name: 'Metformina', route: 'oral_tablets',
  unit: 'mg', concentrations }).concentrations;
assert.deepEqual(general('500; 850; 1.000'), [500, 850, 1000]);
assert.deepEqual(general('12.500,5'), [12500.5]);
assert.deepEqual(general('0.25; 1.5; 2,5'), [0.25, 1.5, 2.5]);
assert.equal(concentrationsProblem('0,25; 0,5mg; 1'),
  'Não entendi “0,5mg”: escreva só os números, separados por ponto e vírgula.');
assert.equal(concentrationsProblem('500 mg; 850 mg'),
  'Não entendi “500 mg”: escreva só os números, separados por ponto e vírgula.');
assert.equal(concentrationsProblem('0,25; 0,5; 1;'), '');
assert.equal(concentrationsProblem(''), '');
assert.equal(medicationLabel({ name: 'Rybelsus', category: 'general', route: 'oral_tablets' }), 'Rybelsus (oral, comprimidos)');
assert.equal(medicationLabel({ name: 'Ozempic', category: 'pen', route: 'subcutaneous' }), 'Ozempic (caneta)');
assert.deepEqual(ROUTES.map((route) => route.value), [
  'subcutaneous', 'oral_drops', 'oral_tablets', 'intramuscular', 'transdermal', 'sublingual', 'intravenous', 'topical'
]);
assert.equal(ROUTES[1].label, 'Oral (gotas)');
assert.equal(inUseSentence(1), 'Está na ficha de 1 paciente.');

// A doença: o CID aparado e em maiúsculas; na tela, 'E66 · Obesidade'; o filtro olha o CID e o nome, sem acento.
assert.deepEqual(diseasePayload({ cid: ' e66.0 ', name: ' Obesidade ' }), { cid: 'E66.0', name: 'Obesidade' });
const obesity = { cid: 'E66', name: 'Obesidade' };
const hepatic = { cid: 'K76.0', name: 'Esteatose hepática' };
assert.equal(diseaseLabel(obesity), 'E66 · Obesidade');
assert.ok(diseaseMatches(obesity, 'e66'));
assert.ok(diseaseMatches(obesity, 'OBES'));
assert.ok(diseaseMatches(hepatic, 'hepatica'));
assert.ok(diseaseMatches(hepatic, ''));
assert.ok(!diseaseMatches(obesity, 'i10'));
assert.equal(inUseSentence(3), 'Está na ficha de 3 pacientes.');

// O corpo do lançamento: peso com vírgula vira número; sem caneta, sem dose.
assert.deepEqual(followUpPayload({ date: '2026-12-23', weightKg: '94,5', penId: 3, doseMg: 0.5 }),
                 { date: '2026-12-23', weightKg: 94.5, penId: 3, doseMg: 0.5 });
assert.deepEqual(followUpPayload({ date: '2026-12-23', weightKg: '94,5', penId: null, doseMg: 0.5 }),
                 { date: '2026-12-23', weightKg: 94.5, penId: null, doseMg: null });

// O convite: a mensagem pronta do WhatsApp, a validade no fuso da unidade e a senha do primeiro acesso.
assert.equal(
  whatsappLink('https://x/convite/abc', 'Maria'),
  `https://wa.me/?text=${encodeURIComponent(
    'Olá, Maria! Este é o seu link para acompanhar o tratamento no Celeno: https://x/convite/abc')}`
);
assert.equal(formatDateTime('2026-12-23T13:05:00Z'), '23/12/2026 10:05');
assert.equal(formatDateTime(null), '—');
assert.equal(passwordProblem('1234567', '1234567'), 'A senha precisa de 8 caracteres ou mais.');
assert.equal(passwordProblem('segredo123', 'segredo124'), 'As senhas não batem.');
assert.equal(passwordProblem('segredo123', 'segredo123'), '');

// O registro de acessos, numa frase.
assert.equal(accessLabel({ action: 'login' }), 'Entrou no sistema');
assert.equal(accessLabel({ action: 'patient-read', patientName: 'Maria Souza' }), 'Abriu os dados de Maria Souza');

// A caneta que ficou salva não vai no PUT: a API a mantém.
assert.deepEqual(followUpPayload({ date: '2026-12-23', weightKg: '94,5', penId: KEPT, doseMg: null }),
                 { date: '2026-12-23', weightKg: 94.5 });

// O perfil: a senha nova é opcional; vazia, não muda o login.
assert.deepEqual(
  profilePayload({ name: ' Ana ', email: ' Ana@X.com ', currentPassword: 'segredo123', newPassword: '', confirmation: '' }),
  { name: 'Ana', email: 'Ana@X.com', currentPassword: 'segredo123', newPassword: null }
);
assert.equal(profilePayload({ name: 'Ana', email: 'a@x.com', currentPassword: 's', newPassword: 'nova-senha-1',
                              confirmation: 'nova-senha-1' }).newPassword, 'nova-senha-1');
assert.equal(newPasswordProblem('', ''), '');
assert.equal(newPasswordProblem('', 'abc'), 'As senhas não batem.');
assert.equal(newPasswordProblem('curta', 'curta'), 'A senha precisa de 8 caracteres ou mais.');
assert.equal(newPasswordProblem('nova-senha-1', 'nova-senha-1'), '');

// A linha debaixo da marca: o slogan e a médica, pelo tratamento e o primeiro nome (do paciente, a médica dele).
const line = (name) => brandLine({ role: 'doctor', name });
assert.equal(line('Dra. Fabíola Souza Lima'), 'Medicina de Família · Dra. Fabíola');
assert.equal(line('Dr. João Pedro'), 'Medicina de Família · Dr. João');
assert.equal(line('dra fabíola souza'), 'Medicina de Família · dra fabíola');
assert.equal(line('  Fabíola   Souza '), 'Medicina de Família · Fabíola');
assert.equal(brandLine({ role: 'patient', name: 'Maria Souza', doctorName: 'Dra. Fabíola Souza' }),
             'Medicina de Família · Dra. Fabíola');
assert.equal(brandLine({ role: 'patient', name: 'Maria Souza', doctorName: null }), 'Medicina de Família');
assert.equal(brandLine(null), 'Medicina de Família');

// O admin: a marca sem nome; o médico, pelo tratamento e o primeiro nome.
assert.equal(brandLine({ role: 'admin', name: 'Vinicius' }), 'Medicina de Família');
assert.equal(shortName('Dra. Fabíola Souza'), 'Dra. Fabíola');
assert.equal(decodeURIComponent(doctorWhatsappLink('https://x/convite-medico/abc', 'Dra. Fabíola Souza')
  .split('text=')[1]), 'Olá, Dra. Fabíola! Este é o seu link para entrar no Celeno: https://x/convite-medico/abc');
assert.deepEqual(['pending', 'expired', 'active'].map(doctorStatusLabel),
  ['Convite pendente', 'Convite vencido', 'Ativo']);
assert.deepEqual(doctorPayload({ name: ' Dra. Ana ', email: ' ana@example.com ' }),
  { name: 'Dra. Ana', email: 'ana@example.com' });

// O feedback: a nota pela palavra, e o comentário aparado (vazio é nenhum).
assert.equal(ratingLabel(1), '1 · Ruim');
assert.equal(ratingLabel(5), '5 · Ótimo');
assert.deepEqual(feedbackPayload({ rating: 4, comment: '  bom  ' }), { rating: 4, comment: 'bom' });
assert.deepEqual(feedbackPayload({ rating: 3, comment: '   ' }), { rating: 3, comment: null });

// A lista do admin: a média com uma casa e vírgula, e o perfil de quem mandou.
const rated = (ratings) => ratings.map((rating) => ({ rating }));
assert.equal(feedbackSummary([]), '');
assert.equal(feedbackSummary(rated([5])), 'Média 5,0 de 5 em 1 feedback');
assert.equal(feedbackSummary(rated([5, 4, 5, 5, 4])), 'Média 4,6 de 5 em 5 feedbacks');
assert.equal(roleLabel('doctor'), 'Médico');
assert.equal(roleLabel('patient'), 'Paciente');
