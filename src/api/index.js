/**
 * Toda chamada que o front faz, nomeada pelo que ela PERGUNTA e não pela URL.
 */
import http from './client';

const data = (response) => response.data;

export const users = {
  /** O usuário da sessão, com o `role` ('admin', 'doctor' ou 'patient'); do paciente, o `patientId` e o `doctorName`.
   * 401 sem cookie. */
  me: () => http.get('/users/me').then(data),
  /** { name, email, currentPassword, newPassword } → o mesmo corpo do me. Um e-mail ou uma senha nova trocam o login,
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
  /** { id, doctorId, doctorName, userId, name, email, heightM, diseases, medications, nutritionist, consentedAt,
   * inviteExpiresAt }; diseases: [{ id, cid, name }], pelo CID; medications: [{ id, name, category, route }], pelo
   * nome. A médica dele ou o próprio paciente. */
  get: (patientId) => http.get(`/patients/${patientId}`).then(data),
  /** O corpo é o patientPayload (format.js). 422 unknown-disease, 422 unknown-medication. */
  create: (body) => http.post('/patients', body).then(data),
  /** O mesmo corpo do create, inteiro. */
  update: (patientId, body) => http.put(`/patients/${patientId}`, body).then(data),
  /** 409 deletion-needs-confirmation enquanto `confirmed` não vier. */
  remove: (patientId, confirmed = false) => http.delete(`/patients/${patientId}`, { params: { confirmed } }),
  /** { link, expiresAt }: um link novo, que substitui o anterior. 422 patient-email-missing. */
  invite: (patientId) => http.post(`/patients/${patientId}/invite`).then(data),
  /** Em ordem de data, cada um com o `bmi`. */
  followUps: (patientId) => http.get(`/patients/${patientId}/follow-ups`).then(data),
  /** O corpo é o followUpPayload (format.js). 409 follow-up-date-taken, 422 pen-dose-not-found, 422 not-a-pen. */
  addFollowUp: (patientId, body) => http.post(`/patients/${patientId}/follow-ups`, body).then(data)
};

export const followUps = {
  update: (followUpId, body) => http.put(`/follow-ups/${followUpId}`, body).then(data),
  remove: (followUpId) => http.delete(`/follow-ups/${followUpId}`)
};

export const medications = {
  /** { id, category ('pen' ou 'general'), name, route, unit, concentrations }: as canetas primeiro, depois pelo nome;
   * as concentrações em ordem. */
  list: () => http.get('/medications').then(data),
  /** O corpo é o medicationPayload (format.js). 409 medication-taken (o mesmo nome e a mesma via);
   * 422 invalid-medication. */
  create: (body) => http.post('/medications', body).then(data),
  update: (medicationId, body) => http.put(`/medications/${medicationId}`, body).then(data),
  /** 409 in-use, com `patients`, enquanto alguma ficha tem a medicação. Os lançamentos guardam o nome e a dose. */
  remove: (medicationId) => http.delete(`/medications/${medicationId}`)
};

export const diseases = {
  /** { id, cid, name }, em ordem de CID. */
  list: () => http.get('/diseases').then(data),
  /** O corpo é o diseasePayload (format.js). 422 invalid-cid; 409 cid-taken, 409 disease-name-taken. */
  create: (body) => http.post('/diseases', body).then(data),
  update: (diseaseId, body) => http.put(`/diseases/${diseaseId}`, body).then(data),
  /** 409 in-use, com `patients`, enquanto alguma ficha tem a doença. */
  remove: (diseaseId) => http.delete(`/diseases/${diseaseId}`)
};

export const invites = {
  /** { firstName }. 404 invite-not-found: desconhecido, usado ou vencido. */
  get: (token) => http.get(`/invites/${token}`).then(data),
  /** { password, consent: true } → o usuário, e a API grava o cookie da sessão. */
  accept: (token, body) => http.post(`/invites/${token}/accept`, body).then(data)
};

export const doctors = {
  /** { id, name, email, status ('pending', 'expired' ou 'active'), inviteExpiresAt (null quando ativo) }, pelo nome.
   * Só o admin. */
  list: () => http.get('/doctors').then(data),
  /** { name, email } → { doctor, link, expiresAt }: o link só aparece agora. 409 email-already-registered. */
  create: (body) => http.post('/doctors', body).then(data),
  /** { link, expiresAt }: um link novo, que substitui o anterior; para quem já entra, troca a senha. */
  invite: (doctorId) => http.post(`/doctors/${doctorId}/invite`).then(data),
  /** 409 doctor-has-patients, com `patients`, enquanto algum paciente é dele. */
  remove: (doctorId) => http.delete(`/doctors/${doctorId}`)
};

export const doctorInvites = {
  /** { shortName }: o tratamento e o primeiro nome. 404 invite-not-found: desconhecido, usado ou vencido. */
  get: (token) => http.get(`/doctor-invites/${token}`).then(data),
  /** { password } → o usuário, e a API grava o cookie da sessão. */
  accept: (token, body) => http.post(`/doctor-invites/${token}`, body).then(data)
};

export const feedbacks = {
  /** { rating (1 a 5), comment (ou null) } → { id, rating, comment, createdAt }. Só médico e paciente. */
  send: (body) => http.post('/feedbacks', body).then(data),
  /** Os 200 mais novos: { id, name, role, rating, comment, createdAt }. Só o admin. */
  list: () => http.get('/feedbacks').then(data)
};

export const accesses = {
  /** Os 200 mais recentes do que diz respeito à médica e aos pacientes dela: { id, action, at, userName,
   * patientName }. */
  list: () => http.get('/accesses').then(data)
};
