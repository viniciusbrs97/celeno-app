/**
 * SweetAlert2 com o tema e a cor do app, lidos do Vuetify a cada chamada.
 *
 *   const { isConfirmed } = await fire({ title: 'Excluir cliente?', icon: 'warning', showCancelButton: true });
 */
import Swal from 'sweetalert2';

import { vuetify } from './vuetify';

/** O aviso curto depois de salvar: no topo, some sozinho em 2 s, sem botão. */
export const saved = () => fire({
  toast: true, position: 'top', icon: 'success', title: 'Salvo.', showConfirmButton: false, timer: 2000
});

export const fire = (options) => {
  const { dark, colors } = vuetify.theme.current.value;
  return Swal.fire({
    theme: dark ? 'dark' : 'light',
    confirmButtonColor: colors.primary,
    confirmButtonText: 'OK',
    cancelButtonText: 'Cancelar',
    ...options
  });
};
