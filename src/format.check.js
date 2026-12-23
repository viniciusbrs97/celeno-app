// node src/format.check.js — sai em silêncio se tudo bate.
import assert from 'node:assert/strict';

import { matchesFilter } from './format.js';

// O filtro das listas: pelo nome, sem diferença de maiúscula nem acento.
const patient = { name: 'Maria Souza' };
assert.ok(matchesFilter(patient, ''));
assert.ok(matchesFilter(patient, '  '));
assert.ok(matchesFilter(patient, 'mária'));
assert.ok(matchesFilter(patient, ' SOUZA '));
assert.ok(!matchesFilter(patient, 'ana'));
assert.ok(!matchesFilter({ name: 'Ana', email: 'maria@example.com' }, 'maria'));
