# celeno-app

Começou agora, do esqueleto do `no-prumo-app`: mesmas convenções, mesmo cliente HTTP, mesma forma de
separar tela de lógica. Consome a [`../celeno-api`](../celeno-api). As telas de hoje — cliente e unidade —
são o ponto de partida e saem quando o domínio de verdade entrar.

Vue 3 (Options API) + Vue Router 5 + Pinia + Vuetify 4 + SweetAlert2 + axios + Sass, em JavaScript (sem
TypeScript), com Vite. As convenções estão no [`CLAUDE.md`](CLAUDE.md).

## Subir

```bash
nvm use            # Node 24 (.nvmrc)
npm install
npm run serve      # http://localhost:8099
```

E a API, em outro terminal — o front proxia `/api` para ela (tirando o prefixo):

```bash
cd ../celeno-api
uv run --env-file .env uvicorn app.main:app --reload   # 127.0.0.1:8000
```

Mude `API_URL` no `.env` se a API estiver em outro lugar. Para entrar, use o `LOCAL_USER_EMAIL` /
`LOCAL_USER_PWD` que a API cria no primeiro start.

## Checar

```bash
npm run check      # os *.check.js, com node:assert
npm run lint
```

## Onde as coisas moram

```
src/
  router.js            as rotas; meta.mode diz se a página mostra leitura ou formulário, meta.public quem dispensa sessão
  api/client.js        axios único; falha vira ApiError { status, code, message, data }; SENTENCES tem a frase de cada errorCode
  api/index.js         as chamadas, nomeadas pelo que perguntam
  format.js            lógica sem Vue (payload, máscara, filtro) + format.check.js que a testa
  components/          AppShell (moldura), PageState (loading/vazio/pendente/erro), customer/ (formulário e leitura)
  pages/               uma por rota; a página busca o dado e escolhe o componente
  plugins/vuetify.js   Vuetify com as cores da paleta
  plugins/swal.js      `fire()` — SweetAlert2 com o tema e a cor do app
  stores/session.js    Pinia: quem está logado
  assets/scss/         _variables (tokens e mixins), colors.module (o que o JS lê), style (global)
```

## As quatro regras que sustentam isso

1. **Uma instância de axios, um lugar que traduz falha.** `api/client.js` transforma todo erro HTTP num
   `ApiError` com a frase em português; nenhuma tela olha `error.response`.
2. **A chamada é nomeada pelo que pergunta.** `customers.units(id)`, não `get('/customers/1/units')`.
   Trocar a URL é mexer em um arquivo.
3. **Lógica sem Vue sai do componente.** Monte payload, máscara e filtro em `src/*.js`, com um
   `*.check.js` irmão de `node:assert` — sem framework de teste, sem fixture.
4. **Nenhum hex solto.** Cor, fonte, raio e breakpoint só de `assets/scss/_variables.scss`; o que o JS
   precisa sai de `colors.module.scss`.

## Fatia de exemplo: salvar um cliente

`CustomerForm.vue` monta o corpo com `customerPayload` (`format.js`, testado em `format.check.js`),
chama `customers.create` / `customers.update` e, se a API recusar, mostra `error.message` — a frase que
`SENTENCES` dá para o `errorCode` (`customer-code-taken`, `state-not-found`…). UF e município vêm de
`places.states()` / `places.cities()`, então a tela só oferece o que a API aceita.

## O que foi deixado de fora de propósito

- **Mapa (MapLibre), gráficos (ApexCharts) e upload de arquivo**, que o no-prumo-app tem.
- **Tema escuro e whitelabel**: os tokens já estão num arquivo só, então viram `var(--…)` quando
  precisarem, sem mexer em quem os usa.
- **Busca e paginação na API**: a lista de clientes filtra na tela.
