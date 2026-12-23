// node src/format.check.js — sai em silêncio se tudo bate.
import assert from 'node:assert/strict';

import {
  addressFromCep, customerPayload, formatPhone, formatZipCode, hasAddress, matchesFilter, namesLabel, unitPayload
} from './format.js';

assert.equal(formatPhone('66999990000'), '(66) 99999-0000');
assert.equal(formatPhone('6633334444'), '(66) 3333-4444');
assert.equal(formatPhone('123'), '123');
assert.equal(formatPhone(null), '');
assert.equal(formatZipCode('78890000'), '78890-000');
assert.equal(formatZipCode(null), '');

const blank = {
  personType: 'individual', name: 'João da Silva', tradeName: 'Sobra', code: '', email: '', phone: '',
  zipCode: '', street: '', number: '', complement: '', district: '', city: '', state: ''
};
assert.equal(hasAddress(blank), false);
assert.deepEqual(customerPayload(blank), {
  personType: 'individual', name: 'João da Silva', tradeName: null, code: null, email: null, phone: null,
  address: null
});

// O payload do teste da celeno-api (tests/test_customers.py, SANTA_RITA), vindo de um formulário com máscara.
const santaRita = {
  ...blank, personType: 'company', name: 'Agropecuária Santa Rita Ltda', tradeName: 'Santa Rita', code: 'ERP-0042',
  email: 'contato@santarita.com.br', phone: '(66) 99999-0000',
  zipCode: '78890-000', street: 'Rodovia BR-163', number: 'km 742', complement: 'Sede', district: 'Zona Rural',
  city: 'Sorriso', state: 'MT'
};
assert.equal(hasAddress(santaRita), true);
assert.deepEqual(customerPayload(santaRita), {
  personType: 'company', name: 'Agropecuária Santa Rita Ltda', tradeName: 'Santa Rita', code: 'ERP-0042',
  email: 'contato@santarita.com.br', phone: '66999990000',
  address: {
    zipCode: '78890000', street: 'Rodovia BR-163', number: 'km 742', complement: 'Sede',
    district: 'Zona Rural', city: 'Sorriso', state: 'MT'
  }
});

// Pessoa física não manda nome fantasia, mesmo com o campo preenchido antes de trocar o tipo.
assert.equal(customerPayload({ ...santaRita, personType: 'individual' }).tradeName, null);

// UF e município da unidade vão aos pares: UF em branco leva o município junto.
const unit = { name: 'Unidade Sul', code: '', state: '', city: 'Sorriso' };
assert.deepEqual(unitPayload(unit), { name: 'Unidade Sul', code: null, state: null, city: null });
assert.deepEqual(unitPayload({ ...unit, code: 'U-01', state: 'MT' }),
                 { name: 'Unidade Sul', code: 'U-01', state: 'MT', city: 'Sorriso' });

// O CEP preenche o que ele sabe e não apaga o que o usuário já digitou.
const found = { zipCode: '78890000', street: 'Rodovia BR-163', complement: null, district: 'Zona Rural',
                city: 'Sorriso', state: 'MT' };
const filled = addressFromCep({ ...blank, number: 'km 742', complement: 'Sede' }, found);
assert.equal(filled.zipCode, '78890-000');
assert.equal(filled.street, 'Rodovia BR-163');
assert.equal(filled.number, 'km 742');
assert.equal(filled.complement, 'Sede');
assert.equal(filled.city, 'Sorriso');

// O filtro das listas: nome ou código, sem diferença de maiúscula nem acento.
const item = { name: 'Unidade São José', code: 'U-04' };
assert.ok(matchesFilter(item, ''));
assert.ok(matchesFilter(item, '  '));
assert.ok(matchesFilter(item, 'sao jose'));
assert.ok(matchesFilter(item, 'UNIDADE'));
assert.ok(matchesFilter(item, ' u-0 '));
assert.ok(!matchesFilter(item, 'q-12'));
assert.ok(!matchesFilter({ name: 'Sede', code: null }, 'null'));
assert.ok(!matchesFilter({ name: 'Sede' }, 'undefined'));

assert.equal(namesLabel([]), '');
assert.equal(namesLabel(['Sul']), 'Sul');
assert.equal(namesLabel(['Sul', 'Norte']), 'Sul e Norte');
assert.equal(namesLabel(['Sul', 'Norte', 'Leste']), 'Sul, Norte e Leste');
assert.equal(namesLabel(['Sul', 'Norte', 'Leste', 'Oeste', 'Centro']), 'Sul, Norte e mais 3');
