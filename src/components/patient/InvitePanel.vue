<template>
  <section class="blk" aria-label="Acesso do paciente">
    <h2>Acesso do paciente</h2>
    <p class="ghost">{{ status }}</p>

    <div v-if="invite" class="link">
      <input class="in" :value="invite.link" readonly aria-label="Link do convite" @focus="$event.target.select()">
      <p class="ghost">Vale até {{ formatDateTime(invite.expiresAt) }}, para um uso só.</p>
      <div class="actions">
        <button class="btn btn-s" type="button" @click="copy">{{ copied ? 'Copiado' : 'Copiar' }}</button>
        <a class="btn btn-s btn-ghost" :href="whatsappLink(invite.link, firstName)" target="_blank" rel="noopener">
          Enviar pelo WhatsApp
        </a>
      </div>
    </div>
    <div v-else class="actions">
      <button class="btn btn-s" type="button" :disabled="!patient.email || sending" @click="create">
        {{ patient.userId ? 'Gerar novo link' : 'Convidar' }}
      </button>
      <span v-if="!patient.email" class="ghost">Cadastre o e-mail para convidar.</span>
    </div>
    <p v-if="error" class="err">{{ error }}</p>
  </section>
</template>

<script>
/** O convite: um link de uso único que a médica copia ou manda pelo WhatsApp. Com acesso, um link novo serve
 * para o paciente trocar a senha ou o e-mail. O link só aparece aqui, na hora: a API guarda só o hash dele. */
import { patients as patientsApi } from '@/api';
import { formatDateTime, whatsappLink } from '@/format';

export default {
  props: {
    patient: { type: Object, required: true }
  },
  data() {
    return { invite: null, copied: false, error: '', sending: false };
  },
  computed: {
    firstName() {
      return this.patient.name.trim().split(/\s+/)[0];
    },
    status() {
      if (this.patient.userId) return `Com acesso, aceito em ${formatDateTime(this.patient.consentedAt)}.`;
      const expiresAt = this.invite?.expiresAt || this.patient.inviteExpiresAt;
      if (new Date(expiresAt) > new Date()) return `Convite pendente até ${formatDateTime(expiresAt)}.`;
      return 'Sem acesso ainda.';
    }
  },
  methods: {
    formatDateTime,
    whatsappLink,
    async create() {
      this.error = '';
      this.sending = true;
      try {
        this.invite = await patientsApi.invite(this.patient.id);
      } catch (error) {
        this.error = error.message;
      } finally {
        this.sending = false;
      }
    },
    async copy() {
      try {
        await navigator.clipboard.writeText(this.invite.link);
        this.copied = true;
      } catch {
        this.error = 'Não deu para copiar: selecione o link e copie à mão.';
      }
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.link { display: flex; flex-direction: column; gap: $space-2; margin-top: $space-3; }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: $space-3; margin-top: $space-3; }
</style>
