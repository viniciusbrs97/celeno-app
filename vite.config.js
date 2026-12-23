/**
 * O dev server proxia /api para a celeno-api, então o browser só fala com ele: mesma origem, nenhum
 * header de CORS, e o cookie de sessão segue junto em toda chamada. A API não tem prefixo /api — o
 * rewrite tira o nosso antes de encaminhar.
 */
import { fileURLToPath, URL } from 'node:url';

import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import vuetify from 'vite-plugin-vuetify';

export default defineConfig(({ mode }) => {
  // Prefixo '' — API_URL só é lida aqui, no Node; não vai para o bundle.
  const env = loadEnv(mode, process.cwd(), '');

  return {
    // Importa só os componentes do Vuetify que os templates usam.
    plugins: [vue(), vuetify({ autoImport: true })],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
    },
    server: {
      port: 8099,
      proxy: {
        '/api': {
          target: env.API_URL || 'http://127.0.0.1:8000',
          changeOrigin: false,
          rewrite: (path) => path.replace(/^\/api/, '')
        }
      }
    }
  };
});
