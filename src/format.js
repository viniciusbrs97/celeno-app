/**
 * Entre a tela e a API, sem Vue: como um dado aparece e o que o formulário envia.
 * `node src/format.check.js` testa.
 */

const digitsOf = (value) => (value || '').replace(/\D/g, '');
const orNull = (value) => value || null;

/** '66999990000' → '(66) 99999-0000' (10 ou 11 dígitos); qualquer outra coisa volta como veio. */
export const formatPhone = (value) => {
  const digits = digitsOf(value);
  if (digits.length === 11) return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  if (digits.length === 10) return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  return value || '';
};

/** '78890000' → '78890-000'. */
export const formatZipCode = (value) => {
  const digits = digitsOf(value);
  if (digits.length === 8) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return value || '';
};

const ADDRESS_KEYS = ['zipCode', 'street', 'number', 'complement', 'district', 'city', 'state'];

/** Algum campo do endereço preenchido: aí CEP, cidade e UF passam a ser obrigatórios (a API exige os três). */
export const hasAddress = (form) => ADDRESS_KEYS.some((key) => form[key]);

const addressOf = (form) => {
  if (!hasAddress(form)) return null;
  return {
    zipCode: digitsOf(form.zipCode),
    street: orNull(form.street),
    number: orNull(form.number),
    complement: orNull(form.complement),
    district: orNull(form.district),
    city: form.city,
    state: form.state
  };
};

/** O corpo do POST e do PUT do cliente: campo vazio vai null, celular e CEP só com dígitos. */
export const customerPayload = (form) => {
  const isCompany = form.personType === 'company';
  return {
    personType: form.personType,
    name: form.name,
    tradeName: isCompany ? orNull(form.tradeName) : null,
    code: orNull(form.code),
    email: orNull(form.email),
    phone: orNull(digitsOf(form.phone)),
    address: addressOf(form)
  };
};

/** O corpo do POST e do PUT da unidade: UF e município vão aos pares, ou nenhum dos dois. */
export const unitPayload = (form) => ({
  name: form.name,
  code: orNull(form.code),
  state: orNull(form.state),
  city: form.state ? orNull(form.city) : null
});

const plain = (text) => String(text).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');

/** O item (cliente, unidade) bate com o filtro digitado: no nome ou, quando tem, no código. */
export const matchesFilter = (item, typed) => {
  const wanted = plain(typed).trim();
  if (!wanted) return true;
  return [item.name, item.code].some((value) => value && plain(value).includes(wanted));
};

/** ['Sul', 'Norte', 'Leste'] → 'Sul, Norte e Leste'; passando de `max`, 'Sul, Norte e mais 3'. */
export const namesLabel = (names, max = 3) => {
  if (names.length <= 1) return names.join('');
  if (names.length > max) return `${names.slice(0, max - 1).join(', ')} e mais ${names.length - max + 1}`;
  return `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`;
};

/** O endereço que o CEP devolve, nos campos do formulário; o que a API não soube fica como está. */
export const addressFromCep = (form, found) => ({
  ...form,
  zipCode: formatZipCode(found.zipCode),
  street: found.street || form.street,
  complement: found.complement || form.complement,
  district: found.district || form.district,
  city: found.city || form.city,
  state: found.state || form.state
});
