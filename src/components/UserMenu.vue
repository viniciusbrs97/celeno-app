<template>
  <div ref="root" class="user-menu" @keydown.esc="closeAndFocus" @keydown.down.prevent="move(1)"
       @keydown.up.prevent="move(-1)">
    <button ref="opener" type="button" class="me" aria-haspopup="menu" :aria-expanded="open ? 'true' : 'false'"
            aria-controls="user-menu" :aria-label="`Menu de ${me?.name || ''}`" @click="toggle">
      {{ initials(me?.name) }}
    </button>
    <div v-if="open" id="user-menu" class="menu" role="menu" :aria-label="me?.name">
      <div class="who" role="none">
        <strong>{{ me?.name }}</strong>
        <span class="ghost">{{ me?.email }}</span>
      </div>
      <router-link role="menuitem" class="item" :to="{ name: 'profile' }" @click="open = false">Meu perfil</router-link>
      <router-link v-if="me?.role !== 'admin'" role="menuitem" class="item" :to="{ name: 'feedback' }"
                   @click="open = false">
        Deixar um feedback
      </router-link>
      <button role="menuitem" type="button" class="item" @click="logOut">Sair</button>
    </div>
  </div>
</template>

<script>
/**
 * O menu de quem está logado: o nome e o e-mail, o perfil, o feedback (médico e paciente) e o sair. Abre pelas iniciais (clique, Enter ou espaço),
 * anda com as setas e fecha com Esc, com um clique fora ou ao navegar.
 */
import { mapStores } from 'pinia';

import { fire } from '@/plugins/swal';
import { initials, useSessionStore } from '@/stores/session';

export default {
  data() {
    return { open: false };
  },
  computed: {
    ...mapStores(useSessionStore),
    me() {
      return this.sessionStore.me;
    }
  },
  watch: {
    $route() {
      this.open = false;
    }
  },
  mounted() {
    document.addEventListener('pointerdown', this.closeOutside);
  },
  unmounted() {
    document.removeEventListener('pointerdown', this.closeOutside);
  },
  methods: {
    initials,
    toggle() {
      this.open = !this.open;
    },
    closeOutside(event) {
      if (this.open && !this.$refs.root.contains(event.target)) this.open = false;
    },
    closeAndFocus() {
      if (!this.open) return;
      this.open = false;
      this.$refs.opener.focus();
    },
    move(step) {
      if (!this.open) return;
      const items = [...this.$refs.root.querySelectorAll('[role="menuitem"]')];
      const index = items.indexOf(document.activeElement);
      items[(index + step + items.length) % items.length].focus();
    },
    async logOut() {
      this.open = false;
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

.user-menu { position: relative; }
.me {
  width: 44px; height: 44px; border-radius: $radius-pill; background: $primary-900; color: $neutral-white;
  display: inline-flex; align-items: center; justify-content: center;
  font-family: inherit; font-weight: $font-weight-bold; font-size: $font-size-label; border: 0; cursor: pointer;
}
.me:focus-visible { outline: 2px solid $primary-600; outline-offset: 2px; }
.menu {
  position: absolute; top: calc(100% + #{$space-2}); right: 0; z-index: 10;
  width: 260px; max-width: calc(100vw - #{$space-5}); padding: $space-2 0;
  background: $neutral-white; border: 1px solid $neutral-300; border-radius: $radius-lg; box-shadow: $shadow-card;
}
.who { display: flex; flex-direction: column; padding: $space-2 $space-4 $space-3; border-bottom: 1px solid $neutral-300; }
.who strong, .who span { overflow-wrap: anywhere; }
.item {
  display: flex; align-items: center; width: 100%; min-height: 44px; padding: 0 $space-4;
  border: 0; background: transparent; color: $neutral-900; font: inherit; text-align: left; cursor: pointer;
}
.item:hover, .item:focus-visible { background: $neutral-100; color: $neutral-900; outline: none; }
</style>
