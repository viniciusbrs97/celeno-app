// node src/format.check.js — sai em silêncio se tudo bate.
import assert from 'node:assert/strict';

import {
  KEPT, accessLabel, brandLine, followUpPayload, formatDate, formatDateTime, formatDecimal, formatDoses, matchesFilter, newPasswordProblem, parseDecimal, passwordProblem, profilePayload,
  patientPayload, penPayload, whatsappLink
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
assert.deepEqual(
  patientPayload({ name: ' Maria ', email: '', heightM: '1,65', conditions: '', medications: '', nutritionist: false }),
  { name: 'Maria', email: null, heightM: 1.65, conditions: '', medications: '', nutritionist: false }
);
assert.deepEqual(
  patientPayload({ name: 'Maria', email: ' Maria@Example.com ', heightM: '1.7', conditions: 'Hipertensão\n',
                   medications: 'Losartana', nutritionist: true }),
  { name: 'Maria', email: 'Maria@Example.com', heightM: 1.7, conditions: 'Hipertensão', medications: 'Losartana',
    nutritionist: true }
);

// As doses da caneta: digitadas separadas por ponto e vírgula, mostradas sem zero à direita.
assert.deepEqual(penPayload({ brand: ' Ozempic ', doses: '0,25; 0,5;1;' }), { brand: 'Ozempic', dosesMg: [0.25, 0.5, 1] });
assert.deepEqual(penPayload({ brand: 'X', doses: 'abc; 2,5' }), { brand: 'X', dosesMg: [2.5] });
assert.equal(formatDoses([0.25, 0.5, 1]), '0,25 · 0,5 · 1 mg');
assert.equal(formatDoses([]), '—');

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
  { name: 'Ana', email: 'Ana@X.com', currentPassword: 'segredo123', newPassword: null, specialty: null }
);
assert.equal(profilePayload({ name: 'Ana', email: 'a@x.com', currentPassword: 's', newPassword: '', confirmation: '',
                              specialty: ' Medicina de Família ' }).specialty, 'Medicina de Família');
assert.equal(profilePayload({ name: 'Ana', email: 'a@x.com', currentPassword: 's', newPassword: '', confirmation: '',
                              specialty: '  ' }).specialty, null);
assert.equal(profilePayload({ name: 'Ana', email: 'a@x.com', currentPassword: 's', newPassword: 'nova-senha-1',
                              confirmation: 'nova-senha-1' }).newPassword, 'nova-senha-1');
assert.equal(newPasswordProblem('', ''), '');
assert.equal(newPasswordProblem('', 'abc'), 'As senhas não batem.');
assert.equal(newPasswordProblem('curta', 'curta'), 'A senha precisa de 8 caracteres ou mais.');
assert.equal(newPasswordProblem('nova-senha-1', 'nova-senha-1'), '');

// A linha debaixo da marca: a especialidade e o nome da médica (do paciente, a médica dele).
const fabiola = { name: 'Dra. Fabíola', specialty: 'Medicina de Família' };
assert.equal(brandLine({ role: 'doctor', ...fabiola }), 'Medicina de Família · Dra. Fabíola');
assert.equal(brandLine({ role: 'doctor', name: 'Dra. Fabíola', specialty: null }), 'Dra. Fabíola');
assert.equal(brandLine({ role: 'patient', name: 'Maria', specialty: null, doctor: fabiola }),
             'Medicina de Família · Dra. Fabíola');
assert.equal(brandLine({ role: 'patient', name: 'Maria', doctor: null }), '');
assert.equal(brandLine(null), '');
