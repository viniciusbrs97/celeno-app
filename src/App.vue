<template>
  <!-- Rota pública (o login) é a tela inteira; as outras vêm dentro da moldura. Nada antes da 1ª navegação. -->
  <template v-if="$route.matched.length">
    <router-view v-if="$route.meta.public" />
    <AppShell v-else />
  </template>
</template>

<script>
import AppShell from '@/components/AppShell.vue';

export default {
  components: { AppShell }
};
</script>
