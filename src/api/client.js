/**
 * A instância única do axios, e o único lugar onde uma falha HTTP vira algo que uma tela renderiza.
 *
 * O contrato da API é o `errorCode` (celeno-api, app/api/errors.py) — a mensagem é dela, para o log.
 * A rejeição carrega o código, o status e uma frase escrita AQUI para quem lê a tela.
 *
 * A autenticação é o cookie de sessão, e nenhum token é guardado aqui. No dev server tudo vai para `/api`
 * pelo proxy, mesma origem. Em produção a API mora em outro endereço (`VITE_API_URL`, `api.<domínio>`), do
 * mesmo site que o front: o `withCredentials` faz o browser mandar o cookie para lá.
 */
import axios from 'axios';

import { inUseSentence } from '../format.js';

export const http = axios.create({
  baseURL: import.meta.env?.VITE_API_URL || '/api', // ?.: o npm run check roda no Node, sem o Vite
  withCredentials: true,
  timeout: 20000,
  headers: { Accept: 'application/json' }
});

/** O que uma tela renderiza quando uma chamada falha. Nunca um erro cru do axios. `data` é o corpo da
 * resposta, para a recusa que traz algo além do código. */
export class ApiError extends Error {
  constructor({ status, code, message, data = null }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

/** Uma frase por `errorCode` da API. Código novo na API = linha nova aqui. A frase que depende do corpo da recusa é
 * uma função dele. */
export const SENTENCES = {
  'patient-not-found': 'Paciente não encontrado.',
  'patient-email-missing': 'Cadastre o e-mail do paciente para convidar.',
  'deletion-needs-confirmation': 'Apagar o paciente apaga todos os dados dele: confirme para seguir.',
  'follow-up-not-found': 'Lançamento não encontrado.',
  'follow-up-date-taken': 'Já existe um lançamento nessa data.',
  'follow-up-date-in-future': 'A data do lançamento não pode ser no futuro.',
  'medication-not-found': 'Medicação não encontrada.',
  'medication-taken': 'Esse nome já está na lista.',
  'invalid-medication': 'Confira a via, a unidade e as concentrações.',
  'not-a-pen': 'No lançamento, escolha uma caneta.',
  'pen-dose-not-found': 'Essa caneta não tem essa dose.',
  'in-use': (data) => inUseSentence(data?.patients),
  'disease-not-found': 'Doença não encontrada.',
  'unknown-disease': 'Uma das doenças saiu da lista. Abra o formulário de novo.',
  'unknown-medication': 'Uma das medicações saiu da lista. Abra o formulário de novo.',
  'cid-taken': 'Esse CID já está na lista.',
  'disease-name-taken': 'Esse nome já está na lista.',
  'invalid-cid': 'O CID vai como no CID-10: uma letra e dois números, como E66 ou K76.0.',
  'invite-not-found': 'Este link não vale mais. Peça um novo à sua médica.',
  'not-allowed': 'Você não tem acesso a isso.',
  'doctor-not-found': 'Esse médico não está mais na lista.',
  'doctor-has-patients': (data) => (data?.patients === 1
    ? 'Esse médico tem 1 paciente: não dá para remover.'
    : `Esse médico tem ${data?.patients} pacientes: não dá para remover.`),
  'email-already-registered': 'Esse e-mail já é de outra pessoa: cada pessoa precisa do seu.',
  'wrong-current-password': 'A senha atual não confere.',
  'invalid-password': 'A senha precisa de 8 caracteres ou mais.',
  'invalid-credentials': 'E-mail ou senha incorretos.',
  'not-authenticated': 'Sessão expirada — entre de novo.',
  'auth-unavailable': 'O serviço de login não respondeu.'
};

/** A frase que a tela mostra: a do código, ou a do status quando o código é desconhecido. */
export const sentenceFor = (status, code, data = null) => {
  const known = SENTENCES[code];
  if (typeof known === 'function') return known(data);
  if (known) return known;
  if (status === 0) return 'A API não respondeu. Tente de novo em instantes.';
  if (status === 401) return 'Sessão expirada — entre de novo.';
  if (status === 422) return 'A API recusou algum campo.';
  if (status >= 500) return 'A API quebrou nessa chamada.';
  return 'A chamada falhou.';
};

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0;
    const code = error.response?.data?.errorCode ?? null;
    return Promise.reject(new ApiError({
      status, code, message: sentenceFor(status, code, error.response?.data), data: error.response?.data ?? null
    }));
  }
);

export default http;
