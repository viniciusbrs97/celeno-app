/**
 * A instância única do axios, e o único lugar onde uma falha HTTP vira algo que uma tela renderiza.
 *
 * O contrato da API é o `errorCode` (celeno-api, app/api/errors.py) — a mensagem é dela, para o log.
 * A rejeição carrega o código, o status e uma frase escrita AQUI para quem lê a tela.
 *
 * A autenticação é o cookie de sessão: tudo vai para `/api` pelo proxy do dev server, mesma origem,
 * então o browser já o envia sozinho. Nenhum token é guardado aqui.
 */
import axios from 'axios';

export const http = axios.create({
  baseURL: '/api',
  timeout: 20000,
  headers: { Accept: 'application/json' }
});

/** O que uma tela renderiza quando uma chamada falha. Nunca um erro cru do axios. `data` é o corpo da
 * resposta, para a recusa que traz o que a tela pergunta (as unidades que seriam excluídas). */
export class ApiError extends Error {
  constructor({ status, code, message, data = null }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

/** Uma frase por `errorCode` da API. Código novo na API = linha nova aqui. */
export const SENTENCES = {
  'customer-not-found': 'Cliente não encontrado.',
  'customer-code-taken': 'Já existe um cliente com esse código interno.',
  'unit-not-found': 'Unidade não encontrada.',
  'unit-not-in-customer': 'Essa unidade não é deste cliente.',
  'deletion-needs-confirmation': 'Excluir o cliente exclui as unidades dele: confirme para seguir.',
  'state-not-found': 'A UF não é aceita pela API.',
  'city-not-found': 'O município não é dessa UF.',
  'cep-not-found': 'CEP não encontrado.',
  'cep-unavailable': 'A busca de CEP não respondeu. Preencha o endereço à mão.',
  'country-not-found': 'País não encontrado.',
  'email-already-registered': 'Já existe um usuário com esse e-mail.',
  'invalid-password': 'A senha é curta demais.',
  'invalid-credentials': 'E-mail ou senha incorretos.',
  'not-authenticated': 'Sessão expirada — entre de novo.',
  'auth-unavailable': 'O serviço de login não respondeu.'
};

/** A frase que a tela mostra: a do código, ou a do status quando o código é desconhecido. */
export const sentenceFor = (status, code) => {
  const known = SENTENCES[code];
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
      status, code, message: sentenceFor(status, code), data: error.response?.data ?? null
    }));
  }
);

export default http;
