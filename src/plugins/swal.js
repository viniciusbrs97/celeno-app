/**
 * SweetAlert2 com o tema e a cor do app, lidos do Vuetify a cada chamada.
 *
 *   const { isConfirmed } = await fire({ title: 'Excluir cliente?', icon: 'warning', showCancelButton: true });
 */
import Swal from 'sweetalert2';

import { vuetify } from './vuetify';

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
