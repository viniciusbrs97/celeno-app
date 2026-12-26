<template>
  <!-- O <v-app> fica só para o tema do Vuetify chegar aos componentes dele. -->
  <v-app>
    <div class="shell">
      <header class="top no-print">
        <router-link :to="home" class="brand">
          <span class="h">Celeno</span>
          <span v-if="line" class="line">{{ line }}</span>
        </router-link>
        <nav aria-label="Seções" class="sections">
          <router-link v-for="section in sections" :key="section.root" :to="section.to" class="sec"
                       :class="{ on: isOn(section) }" :aria-current="isOn(section) ? 'page' : undefined">
            {{ section.label }}
          </router-link>
        </nav>
        <div class="grow" />
        <UserMenu />
      </header>

      <main class="body">
        <!-- A chave remonta a página a cada rota: do formulário para a leitura, a mesma página busca de novo. -->
        <router-view :key="$route.fullPath" />
      </main>
    </div>
  </v-app>
</template>

<script>
/**
 * A moldura: a marca (com o slogan e a médica), as seções da médica e o menu de quem está logado.
 * O paciente só tem a marca, com a linha da médica dele, e o menu.
 */
import { mapStores } from 'pinia';

import UserMenu from '@/components/UserMenu.vue';
import { brandLine } from '@/format';
import { homeRoute, useSessionStore } from '@/stores/session';

const SECTIONS = [
  { label: 'Pacientes', to: { name: 'patients' }, root: '/pacientes' },
  { label: 'Medicações', to: { name: 'medications' }, root: '/medicacoes' },
  { label: 'Doenças', to: { name: 'diseases' }, root: '/doencas' },
  { label: 'Acessos', to: { name: 'accesses' }, root: '/acessos' }
];
const ADMIN_SECTIONS = [
  { label: 'Médicos', to: { name: 'doctors' }, root: '/medicos' },
  { label: 'Feedbacks', to: { name: 'feedbacks' }, root: '/feedbacks' }
];

export default {
  components: { UserMenu },
  computed: {
    ...mapStores(useSessionStore),
    sections() {
      const role = this.sessionStore.me?.role;
      if (role === 'admin') return ADMIN_SECTIONS;
      return role === 'doctor' ? SECTIONS : [];
    },
    home() {
      return homeRoute(this.sessionStore.me);
    },
    line() {
      return brandLine(this.sessionStore.me);
    }
  },
  methods: {
    isOn(section) {
      return this.$route.path.startsWith(section.root);
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.shell { min-height: 100vh; display: flex; flex-direction: column; background: $neutral-50; }
.top {
  min-height: $header-height; flex: none; display: flex; flex-wrap: wrap; align-items: center;
  gap: $space-3 $space-5; padding: 10px $space-5;
  background: $neutral-white; border-bottom: 1px solid $neutral-300;
}
.brand { display: flex; flex-direction: column; min-width: 0; color: $neutral-900; line-height: 1.25; }
.line {
  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
  color: $neutral-700; font-size: $font-size-label;
}
.brand:hover { color: $neutral-900; }
.sections { display: flex; gap: $space-1; }
.sec { padding: 6px $space-3; border-radius: $radius-md; color: $neutral-800; font-weight: $font-weight-semibold; }
.sec:hover { background: $neutral-100; color: $neutral-900; }
.sec.on { background: $primary-900; color: $neutral-white; }
.grow { flex: 1; }
.body { flex: 1; width: 100%; max-width: 980px; margin: 0 auto; padding: $space-5; }
@include below('tablet') {
  .body { padding: $space-4; }
  .sections { order: 3; flex: 1 1 100%; overflow-x: auto; }
}
// No celular as quatro seções não cabem numa linha (a última sumia para o lado): duas por linha, todas à vista.
@include below('mobile') {
  .sections { display: grid; grid-template-columns: 1fr 1fr; overflow-x: visible; }
  .sec { text-align: center; }
}
</style>
