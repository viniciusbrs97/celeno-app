<template>
  <div class="login">
    <form class="card" @submit.prevent="submit">
      <div>
        <h1 class="h">Celeno</h1>
        <p class="slogan">{{ SLOGAN }}</p>
      </div>
      <p class="hint">Entre para continuar</p>

      <div class="field">
        <label for="email">E-mail</label>
        <input id="email" v-model.trim="form.email" class="in" type="email" autocomplete="username" required>
      </div>
      <div class="field">
        <label for="password">Senha</label>
        <PasswordInput id="password" v-model="form.password" autocomplete="current-password" required />
      </div>

      <p v-if="error" class="err">{{ error }}</p>
      <button class="btn" type="submit" :disabled="sending">{{ sending ? 'Entrando…' : 'Entrar' }}</button>
      <p class="ghost forgot">Paciente que esqueceu a senha: peça um link novo à sua médica.</p>
    </form>
  </div>
</template>

<script>
/** O login. O token nunca chega aqui: a API o guarda no cookie de sessão. */
import { mapStores } from 'pinia';

import PasswordInput from '@/components/PasswordInput.vue';
import { SLOGAN } from '@/format';
import { homeRoute, useSessionStore } from '@/stores/session';

export default {
  components: { PasswordInput },
  data() {
    return { SLOGAN, form: { email: '', password: '' }, error: '', sending: false };
  },
  computed: {
    ...mapStores(useSessionStore)
  },
  methods: {
    async submit() {
      this.error = '';
      this.sending = true;
      try {
        await this.sessionStore.logIn(this.form.email, this.form.password);
        this.$router.push(homeRoute(this.sessionStore.me));
      } catch (error) {
        this.error = error.message;
      } finally {
        this.sending = false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.login { min-height: 100vh; display: grid; place-items: center; padding: $space-5; background: $primary-900; }
.card {
  display: flex; flex-direction: column; gap: $space-4;
  width: 100%; max-width: 360px; padding: $space-6;
  background: $neutral-white; border-radius: $radius-lg; box-shadow: $shadow-card;
}
.card .hint { margin: -#{$space-3} 0 0; }
.forgot { margin: 0; font-size: $font-size-label; }
.slogan { margin: 0; color: $neutral-700; font-size: $font-size-label; }
</style>
