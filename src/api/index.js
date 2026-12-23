/**
 * Toda chamada que o front faz, nomeada pelo que ela PERGUNTA e não pela URL.
 */
import http from './client';

const data = (response) => response.data;

export const users = {
  /** O usuário da sessão. 401 sem cookie. */
  me: () => http.get('/users/me').then(data),
  /** Cria o usuário e a identidade dele com a senha dada. Não mexe na sessão de quem chamou. */
  signUp: (body) => http.post('/users', body).then(data)
};

export const auth = {
  /** O usuário, e a API grava o cookie da sessão. 401 invalid-credentials. */
  logIn: (body) => http.post('/auth/login', body).then(data),
  logOut: () => http.post('/auth/logout')
};

export const customers = {
  list: () => http.get('/customers').then(data),
  /** { id, personType, name, tradeName, code, email, phone, address } — phone e address.zipCode só com
   * dígitos; address pode vir null. */
  get: (customerId) => http.get(`/customers/${customerId}`).then(data),
  /** O corpo é o customerPayload (format.js). 422 state-not-found, city-not-found; 409 customer-code-taken. */
  create: (body) => http.post('/customers', body).then(data),
  /** O mesmo corpo do create, inteiro: o que faltar é apagado. */
  update: (customerId, body) => http.put(`/customers/${customerId}`, body).then(data),
  /** 409 deletion-needs-confirmation enquanto tiver unidade e `confirmed` não vier; o corpo da recusa traz
   * `units`, as que sairiam junto. */
  remove: (customerId, confirmed = false) =>
    http.delete(`/customers/${customerId}`, { params: { confirmed } }),
  units: (customerId) => http.get(`/customers/${customerId}/units`).then(data),
  /** { name, code, city, state } — city e state são opcionais, mas vêm aos pares. */
  createUnit: (customerId, body) => http.post(`/customers/${customerId}/units`, body).then(data)
};

export const units = {
  get: (unitId) => http.get(`/units/${unitId}`).then(data),
  update: (unitId, body) => http.put(`/units/${unitId}`, body).then(data)
};

export const places = {
  countries: () => http.get('/countries').then(data),
  /** As UFs de um país, por nome. */
  states: (countryCode = 'BR') => http.get(`/countries/${countryCode}/states`).then(data),
  cities: (abbreviation, countryCode = 'BR') =>
    http.get(`/countries/${countryCode}/states/${abbreviation}/cities`).then(data),
  /** O endereço de um CEP, para preencher o formulário. 404 cep-not-found, 502 cep-unavailable. */
  address: (zipCode) => http.get(`/ceps/${zipCode}`).then(data)
};
