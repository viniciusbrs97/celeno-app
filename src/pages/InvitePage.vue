<template>
  <div class="invite">
    <div class="card">
      <h1 class="h">Celeno</h1>
      <p v-if="loading" class="hint">Abrindo o convite…</p>
      <template v-else-if="loadError">
        <p class="err">{{ loadError }}</p>
        <router-link v-if="used" class="btn" :to="{ name: 'login' }">Já tenho acesso: entrar com e-mail e senha</router-link>
      </template>

      <form v-else @submit.prevent="submit">
        <p class="hello">Olá, {{ firstName }}</p>
        <p v-if="forDoctor" class="hint">Crie sua senha para entrar no Celeno.</p>
        <template v-else>
          <p class="hint">Antes do primeiro acesso, leia como os seus dados são usados.</p>

          <section class="term" aria-label="Termo de consentimento">
            <h2>Termo de consentimento</h2>
            <p v-for="paragraph in TERM" :key="paragraph">{{ paragraph }}</p>
          </section>

          <label class="check">
            <input v-model="consent" type="checkbox" required>
            Li e concordo
          </label>
        </template>

        <div class="field">
          <label for="password">Crie uma senha</label>
          <PasswordInput id="password" v-model="password" autocomplete="new-password" required />
          <span class="ghost">8 caracteres ou mais.</span>
        </div>
        <div class="field">
          <label for="confirmation">Repita a senha</label>
          <PasswordInput id="confirmation" v-model="confirmation" autocomplete="new-password" required />
        </div>

        <p v-if="error" class="err">{{ error }}</p>
        <button class="btn" type="submit" :disabled="sending || !(consent || forDoctor)">
          {{ sending ? 'Criando…' : 'Criar meu acesso' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script>
/** O convite, aberto pelo paciente (o termo, o aceite e a senha) ou pelo médico que o admin cadastrou (só a senha):
 * a rota diz qual, em `meta.invite`. Ao criar, já entra logado no começo dele. */
import { doctorInvites, invites } from '@/api';
import PasswordInput from '@/components/PasswordInput.vue';
import { passwordProblem } from '@/format';
import { homeRoute, useSessionStore } from '@/stores/session';

const TERM = [
  'O Celeno guarda o seu nome, e-mail, altura, peso, doenças pré-existentes, medicações em uso, a caneta e a dose '
    + 'aplicadas e se você acompanha com nutricionista. Esses dados servem só para acompanhar o seu tratamento.',
  'Quem vê os seus dados é a sua médica e você.',
  'Cada entrada no sistema e cada abertura da sua página ficam registradas.',
  'Você pode pedir à sua médica, a qualquer momento, a correção dos seus dados ou a exclusão de tudo.'
];

const DOCTOR_LINK_GONE = 'Este link não vale mais. Peça um novo a quem cadastrou você.';

export default {
  components: { PasswordInput },
  data() {
    return {
      TERM, firstName: '', loading: true, loadError: '', used: false,
      consent: false, password: '', confirmation: '', error: '', sending: false
    };
  },
  computed: {
    forDoctor() {
      return this.$route.meta.invite === 'doctor';
    }
  },
  created() {
    this.load();
  },
  methods: {
    async load() {
      try {
        const { token } = this.$route.params;
        if (this.forDoctor) ({ shortName: this.firstName } = await doctorInvites.get(token));
        else ({ firstName: this.firstName } = await invites.get(token));
      } catch (error) {
        // A frase de sempre manda pedir à médica; o médico pede a quem o cadastrou.
        this.loadError = this.forDoctor && error.status === 404 ? DOCTOR_LINK_GONE : error.message;
        if (error.status === 404) await this.goInIfLoggedIn();
      } finally {
        this.loading = false;
      }
    },
    // O paciente volta pelo link da conversa do WhatsApp, o único endereço que ele tem: com sessão, vai para a
    // página dele; sem, o link usado ou vencido oferece o login.
    async goInIfLoggedIn() {
      const session = useSessionStore();
      await session.load();
      if (session.me) this.$router.replace(homeRoute(session.me));
      else this.used = true;
    },
    async submit() {
      this.error = passwordProblem(this.password, this.confirmation);
      if (this.error) return;
      this.sending = true;
      const session = useSessionStore();
      try {
        if (this.forDoctor) await session.acceptDoctorInvite(this.$route.params.token, this.password);
        else await session.acceptInvite(this.$route.params.token, this.password);
        this.$router.push(homeRoute(session.me));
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

.invite { min-height: 100vh; display: grid; place-items: center; padding: $space-5; background: $primary-900; }
.card {
  width: 100%; max-width: 520px; padding: $space-6;
  background: $neutral-white; border-radius: $radius-lg; box-shadow: $shadow-card;
}
form { display: flex; flex-direction: column; gap: $space-4; }
.card > .btn { margin-top: $space-3; }
.hello { font-size: $font-size-title; font-weight: $font-weight-bold; margin: $space-3 0 0; }
.hint { margin: 0; }
.term { padding: $space-4; border: 1px solid $neutral-300; border-radius: $radius-md; }
.term h2 { @include font-overline; color: $neutral-700; margin: 0 0 $space-2; }
.term p { margin: $space-2 0 0; }
.check { display: inline-flex; align-items: center; gap: $space-3; min-height: 44px; cursor: pointer; }
.check input { width: 22px; height: 22px; }
</style>
