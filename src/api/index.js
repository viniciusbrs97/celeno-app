/**
 * Toda chamada que o front faz, nomeada pelo que ela PERGUNTA e não pela URL.
 */
import http from './client';

const data = (response) => response.data;

export const users = {
  /** O usuário da sessão, com o `role` ('doctor' ou 'patient') e a `specialty` (da médica); do paciente, o `patientId`
   * e a médica dele em `doctor: { name, specialty }`. 401 sem cookie. */
  me: () => http.get('/users/me').then(data),
  /** { name, email, currentPassword, newPassword, specialty } → o mesmo corpo do me. Um e-mail ou uma senha nova trocam o login,
   * e a API grava o cookie da sessão nova. 403 wrong-current-password; 403 not-allowed (o paciente e o nome). */
  update: (body) => http.put('/users/me', body).then(data)
};

export const auth = {
  /** O usuário, e a API grava o cookie da sessão. 401 invalid-credentials. */
  logIn: (body) => http.post('/auth/login', body).then(data),
  logOut: () => http.post('/auth/logout')
};

export const patients = {
  /** Os pacientes da médica, por nome. */
  list: () => http.get('/patients').then(data),
  /** { id, doctorId, doctorName, userId, name, email, heightM, conditions, medications, nutritionist,
   * consentedAt, inviteExpiresAt }. A médica dele ou o próprio paciente. */
  get: (patientId) => http.get(`/patients/${patientId}`).then(data),
  /** O corpo é o patientPayload (format.js). */
  create: (body) => http.post('/patients', body).then(data),
  /** O mesmo corpo do create, inteiro. */
  update: (patientId, body) => http.put(`/patients/${patientId}`, body).then(data),
  /** 409 deletion-needs-confirmation enquanto `confirmed` não vier. */
  remove: (patientId, confirmed = false) => http.delete(`/patients/${patientId}`, { params: { confirmed } }),
  /** { link, expiresAt }: um link novo, que substitui o anterior. 422 patient-email-missing. */
  invite: (patientId) => http.post(`/patients/${patientId}/invite`).then(data),
  /** Em ordem de data, cada um com o `bmi`. */
  followUps: (patientId) => http.get(`/patients/${patientId}/follow-ups`).then(data),
  /** O corpo é o followUpPayload (format.js). 409 follow-up-date-taken, 422 pen-dose-not-found. */
  addFollowUp: (patientId, body) => http.post(`/patients/${patientId}/follow-ups`, body).then(data)
};

export const followUps = {
  update: (followUpId, body) => http.put(`/follow-ups/${followUpId}`, body).then(data),
  remove: (followUpId) => http.delete(`/follow-ups/${followUpId}`)
};

export const pens = {
  /** { id, brand, dosesMg }, com as doses em ordem. */
  list: () => http.get('/pens').then(data),
  /** O corpo é o penPayload (format.js). 409 pen-brand-taken. */
  create: (body) => http.post('/pens', body).then(data),
  update: (penId, body) => http.put(`/pens/${penId}`, body).then(data),
  /** Sempre pode: os lançamentos guardam a marca e a dose. */
  remove: (penId) => http.delete(`/pens/${penId}`)
};

export const invites = {
  /** { firstName }. 404 invite-not-found: desconhecido, usado ou vencido. */
  get: (token) => http.get(`/invites/${token}`).then(data),
  /** { password, consent: true } → o usuário, e a API grava o cookie da sessão. */
  accept: (token, body) => http.post(`/invites/${token}/accept`, body).then(data)
};

export const accesses = {
  /** Os 200 mais recentes: { id, action, at, userName, patientName }. */
  list: () => http.get('/accesses').then(data)
};
