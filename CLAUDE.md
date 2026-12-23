### EXPLICITO E NÃO IMPLICITO
- Parâmetro de arrow tem o nome do singular da coleção: `customers.filter((customer) => …)`, `.catch((error) => …)`, `(event)`, `index`. Nunca uma letra. Vale para alias de `v-for`.
- `if` de uma linha com duas ou mais condições vira condição nomeada ou guards separados. Guard de **uma** condição em uma linha fica: `if (!customer) return ''`.
- **Early return sempre que der**, sem `else` depois de `return`.
- Ternário aninhado é proibido: vira função com early returns. Ternário acima de ~80 colunas quebra.
- `const`/`let` de uma ou duas letras ganha nome que diz o que é. O `i` de `for` clássico fica.

### ONDE CADA COISA MORA
- `api/client.js` é o único axios e o único lugar onde falha HTTP vira algo que a tela renderiza (`ApiError`). O contrato é o `errorCode` da API; a frase em português mora no `SENTENCES` daqui.
- `api/index.js` nomeia as chamadas pelo que elas **perguntam**, não pela URL.
- Lógica sem Vue (formato, payload, regra de tela) sai do componente para um `.js` na raiz do `src`, com um `.js` irmão `*.check.js` de `node:assert` que `npm run check` roda.
- Options API em todo componente, com `<script>` depois do `<template>`. Nada de Composition API misturada.
- Cor, fonte, raio e breakpoint só de `assets/scss/_variables.scss`. Nenhum hex solto em componente nem em JS.
