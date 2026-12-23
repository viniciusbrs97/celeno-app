<template>
  <!-- O <v-app> fica só para o tema do Vuetify chegar aos componentes dele. -->
  <v-app>
    <div class="shell">
      <header class="top no-print">
        <router-link :to="home" class="brand">
          <span class="h">Celeno</span>
        </router-link>
        <nav aria-label="Seções" class="sections">
          <router-link v-for="section in sections" :key="section.root" :to="section.to" class="sec"
                       :class="{ on: isOn(section) }" :aria-current="isOn(section) ? 'page' : undefined">
            {{ section.label }}
          </router-link>
        </nav>
        <div class="grow" />
        <button type="button" class="me" :title="`Sair (${sessionStore.me?.name || ''})`"
                :aria-label="`Sair: ${sessionStore.me?.name || ''}`" @click="logOut">
          {{ initials(sessionStore.me?.name) }}
        </button>
      </header>

      <main class="body">
        <!-- A chave remonta a página a cada rota: do formulário para a leitura, a mesma página busca de novo. -->
        <router-view :key="$route.fullPath" />
      </main>
    </div>
  </v-app>
</template>

<script>
/** A moldura: cabeçalho com as seções da médica; o paciente só tem a marca e o sair. */
import { mapStores } from 'pinia';

import { fire } from '@/plugins/swal';
import { homeRoute, initials, useSessionStore } from '@/stores/session';

const SECTIONS = [
  { label: 'Pacientes', to: { name: 'patients' }, root: '/pacientes' },
  { label: 'Canetas', to: { name: 'pens' }, root: '/canetas' },
  { label: 'Acessos', to: { name: 'accesses' }, root: '/acessos' }
];

export default {
  computed: {
    ...mapStores(useSessionStore),
    sections() {
      if (this.sessionStore.me?.role !== 'doctor') return [];
      return SECTIONS;
    },
    home() {
      return homeRoute(this.sessionStore.me);
    }
  },
  methods: {
    initials,
    isOn(section) {
      return this.$route.path.startsWith(section.root);
    },
    async logOut() {
      try {
        await this.sessionStore.logOut();
        this.$router.push({ name: 'login' });
      } catch (error) {
        fire({ icon: 'error', title: 'Não foi possível sair', text: error.message });
      }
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
.brand { color: $neutral-900; }
.brand:hover { color: $neutral-900; }
.sections { display: flex; gap: $space-1; }
.sec { padding: 6px $space-3; border-radius: $radius-md; color: $neutral-800; font-weight: $font-weight-semibold; }
.sec:hover { background: $neutral-100; color: $neutral-900; }
.sec.on { background: $primary-900; color: $neutral-white; }
.grow { flex: 1; }
.me {
  width: 36px; height: 36px; border-radius: $radius-pill; background: $primary-900; color: $neutral-white;
  display: inline-flex; align-items: center; justify-content: center;
  font-family: inherit; font-weight: $font-weight-bold; font-size: $font-size-label; border: 0; cursor: pointer;
}
.body { flex: 1; width: 100%; max-width: 980px; margin: 0 auto; padding: $space-5; }
@include below('tablet') {
  .body { padding: $space-4; }
  .sections { order: 3; flex: 1 1 100%; overflow-x: auto; }
}
</style>
