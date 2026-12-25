// node src/api/client.check.js — sai em silêncio se tudo bate.
import assert from 'node:assert/strict';

import { ApiError, sentenceFor, SENTENCES } from './client.js';

// O código manda; o status só decide quando o código é desconhecido.
assert.equal(sentenceFor(404, 'patient-not-found'), 'Paciente não encontrado.');
assert.equal(sentenceFor(500, 'patient-not-found'), 'Paciente não encontrado.');
assert.equal(sentenceFor(0, null), 'A API não respondeu. Tente de novo em instantes.');
assert.equal(sentenceFor(401, null), 'Sessão expirada — entre de novo.');
assert.equal(sentenceFor(422, null), 'A API recusou algum campo.');
assert.equal(sentenceFor(503, null), 'A API quebrou nessa chamada.');
assert.equal(sentenceFor(409, null), 'A chamada falhou.');
assert.equal(sentenceFor(404, 'codigo-que-a-api-inventou'), 'A chamada falhou.');

// A recusa que traz um número no corpo: a frase usa o número.
assert.equal(sentenceFor(409, 'in-use', { patients: 1 }), 'Está na ficha de 1 paciente.');
assert.equal(sentenceFor(409, 'in-use', { patients: 2 }), 'Está na ficha de 2 pacientes.');
assert.equal(sentenceFor(409, 'medication-taken'), 'Esse nome já está na lista.');
assert.equal(sentenceFor(409, 'doctor-has-patients', { patients: 1 }), 'Esse médico tem 1 paciente: não dá para remover.');
assert.equal(sentenceFor(409, 'doctor-has-patients', { patients: 2 }),
  'Esse médico tem 2 pacientes: não dá para remover.');
assert.equal(sentenceFor(404, 'doctor-not-found'), 'Esse médico não está mais na lista.');
assert.equal(sentenceFor(422, 'not-a-pen'), 'No lançamento, escolha uma caneta.');
assert.equal(sentenceFor(409, 'cid-taken'), 'Esse CID já está na lista.');
assert.equal(sentenceFor(409, 'disease-name-taken'), 'Esse nome já está na lista.');
assert.equal(sentenceFor(422, 'invalid-cid'), 'O CID vai como no CID-10: uma letra e dois números, como E66 ou K76.0.');

// Nenhuma frase fica vazia nem termina sem ponto: ela é lida na tela.
Object.entries(SENTENCES).forEach(([code, entry]) => {
  const sentence = typeof entry === 'function' ? entry({ patients: 2 }) : entry;
  assert.ok(sentence.length > 0, `${code} sem frase`);
  assert.ok(/[.!?]$/.test(sentence), `${code} sem pontuação final`);
});

// A recusa que a tela pergunta chega com o corpo inteiro.
const refusal = new ApiError({
  status: 409, code: 'deletion-needs-confirmation',
  message: SENTENCES['deletion-needs-confirmation'],
  data: { errorCode: 'deletion-needs-confirmation', message: 'confirm to go on' }
});
assert.ok(refusal instanceof Error);
assert.equal(refusal.name, 'ApiError');
assert.equal(refusal.code, 'deletion-needs-confirmation');
assert.equal(refusal.data.errorCode, 'deletion-needs-confirmation');
