<template>
  <div class="head">
    <div class="hint">Sua conta</div>
    <h1 class="h">Meu perfil</h1>
  </div>

  <form class="blk profile" @submit.prevent="save">
    <div class="field">
      <label for="name">Nome <span v-if="isDoctor" class="req">*</span></label>
      <input id="name" v-model="form.name" class="in" maxlength="255" autocomplete="name" :readonly="!isDoctor"
             :required="isDoctor" :aria-describedby="isDoctor ? undefined : 'name-hint'">
      <span v-if="!isDoctor" id="name-hint" class="ghost">Para corrigir o nome, fale com a sua médica.</span>
    </div>
    <div v-if="isDoctor" class="field">
      <label for="specialty">Especialidade</label>
      <input id="specialty" v-model="form.specialty" class="in" maxlength="120" placeholder="Medicina de Família"
             autocomplete="off">
      <span class="ghost">Aparece com o seu nome no alto das páginas, também para os seus pacientes.</span>
    </div>
    <div class="field">
      <label for="email">E-mail de acesso <span class="req">*</span></label>
      <input id="email" v-model="form.email" class="in" type="email" maxlength="255" autocomplete="email" required>
      <span class="ghost">É com ele que você entra.</span>
    </div>

    <fieldset class="new-password">
      <legend>Trocar a senha <span class="ghost">(opcional)</span></legend>
      <div class="field">
        <label for="newPassword">Nova senha</label>
        <PasswordInput id="newPassword" v-model="form.newPassword" autocomplete="new-password" />
        <span class="ghost">8 caracteres ou mais.</span>
      </div>
      <div class="field">
        <label for="confirmation">Repita a nova senha</label>
        <PasswordInput id="confirmation" v-model="form.confirmation" autocomplete="new-password" />
      </div>
    </fieldset>

    <div class="field">
      <label for="currentPassword">Senha atual <span class="req">*</span></label>
      <PasswordInput id="currentPassword" v-model="form.currentPassword" autocomplete="current-password" required />
      <span class="ghost">Pedida a cada mudança, para ninguém mexer na sua conta por você.</span>
    </div>

    <p v-if="error" class="err" role="alert">{{ error }}</p>
    <div>
      <button class="btn" type="submit" :disabled="sending">{{ sending ? 'Salvando…' : 'Salvar' }}</button>
    </div>
  </form>
</template>

<script>
/** Os dados de quem está logado. O paciente muda o e-mail e a senha; o nome dele é da ficha, que a médica cuida. */
import { mapStores } from 'pinia';

import PasswordInput from '@/components/PasswordInput.vue';
import { newPasswordProblem, profilePayload } from '@/format';
import { saved } from '@/plugins/swal';
import { useSessionStore } from '@/stores/session';

const NO_PASSWORDS = { currentPassword: '', newPassword: '', confirmation: '' };

export default {
  components: { PasswordInput },
  data() {
    const { name = '', email = '', specialty } = useSessionStore().me ?? {};  // sem `me`: a API não respondeu
    return { form: { name, email, specialty: specialty || '', ...NO_PASSWORDS }, error: '', sending: false };
  },
  computed: {
    ...mapStores(useSessionStore),
    isDoctor() {
      return this.sessionStore.me?.role === 'doctor';  // ao sair, `me` some antes de a página sair
    }
  },
  methods: {
    async save() {
      this.error = newPasswordProblem(this.form.newPassword, this.form.confirmation);
      if (this.error) return;
      this.sending = true;
      try {
        await this.sessionStore.updateProfile(profilePayload(this.form));
        const { name, email, specialty } = this.sessionStore.me;
        this.form = { name, email, specialty: specialty || '', ...NO_PASSWORDS };
        saved();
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

.profile { display: flex; flex-direction: column; gap: $space-4; max-width: 520px; }
.in[readonly] { background: $neutral-100; color: $neutral-800; }
.new-password { display: flex; flex-direction: column; gap: $space-4; margin: 0; padding: 0; border: 0; }
.new-password legend { margin-bottom: $space-3; padding: 0; font-weight: $font-weight-semibold; }
.profile p { margin: 0; }
</style>
