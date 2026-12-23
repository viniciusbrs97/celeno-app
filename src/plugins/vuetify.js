/**
 * O Vuetify com as cores do design system (`assets/scss/_variables.scss`, via colors.module.scss):
 * os componentes dele e os nossos têm que parecer o mesmo produto. A cor primária também pinta o
 * botão do SweetAlert (plugins/swal.js). Só claro, como o design.
 */
import '@mdi/font/css/materialdesignicons.css';
import 'vuetify/styles';

import { createVuetify } from 'vuetify';
import { Tooltip } from 'vuetify/directives';

import colors from '@/assets/scss/colors.module.scss';

export const vuetify = createVuetify({
  // v-tooltip:bottom="'texto'": o que um botão faz.
  directives: { Tooltip },
  defaults: { VTooltip: { maxWidth: 260, openDelay: 250 } },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          background: colors.white, surface: colors.white, primary: colors.primary,
          secondary: colors.textSecondary, error: colors.error
        }
      }
    }
  }
});
