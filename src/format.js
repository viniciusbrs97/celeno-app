/**
 * Entre a tela e a API, sem Vue: como um dado aparece e o que o formulário envia.
 * `node src/format.check.js` testa.
 */

const plain = (text) => String(text).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');

/** O item (paciente) bate com o filtro digitado, no nome, sem diferença de maiúscula nem acento. */
export const matchesFilter = (item, typed) => {
  const wanted = plain(typed).trim();
  if (!wanted) return true;
  return plain(item.name).includes(wanted);
};
