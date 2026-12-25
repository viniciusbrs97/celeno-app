<template>
  <div class="head">
    <div class="hint">Médicos</div>
    <h1 class="h">Quem atende no Celeno</h1>
  </div>

  <form class="blk form" @submit.prevent="submit">
    <h2>Cadastrar médico</h2>
    <div class="grid">
      <div class="field">
        <label for="name">Nome <span class="req">*</span></label>
        <input id="name" v-model="form.name" class="in" required maxlength="255" autocomplete="off">
        <span class="ghost">Como vai aparecer no sistema, com Dr. ou Dra.: Dra. Fabíola Souza</span>
      </div>
      <div class="field">
        <label for="email">E-mail <span class="req">*</span></label>
        <input id="email" v-model="form.email" class="in" type="email" required maxlength="255" autocomplete="off">
        <span class="ghost">É com ele que o médico vai entrar.</span>
      </div>
    </div>
    <p v-if="error" class="err">{{ error }}</p>
    <button class="btn" type="submit" :disabled="sending">{{ sending ? 'Cadastrando…' : 'Cadastrar' }}</button>
  </form>

  <section v-if="invite" class="blk panel" aria-label="Link do convite">
    <h2>Link de {{ shortName(invite.name) }}</h2>
    <input class="in" :value="invite.link" readonly aria-label="Link do convite" @focus="$event.target.select()">
    <p class="ghost">Vale até {{ formatDateTime(invite.expiresAt) }}, para um uso só.</p>
    <div class="actions">
      <button class="btn btn-s" type="button" @click="copy">{{ copied ? 'Copiado' : 'Copiar' }}</button>
      <a class="btn btn-s btn-ghost" :href="doctorWhatsappLink(invite.link, invite.name)" target="_blank"
         rel="noopener">Mandar pelo WhatsApp</a>
    </div>
    <p v-if="copyError" class="err">{{ copyError }}</p>
  </section>

  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <section v-else class="blk" aria-label="Médicos">
    <table class="table cards">
      <thead>
        <tr>
          <th scope="col">Nome</th>
          <th scope="col">E-mail</th>
          <th scope="col">Situação</th>
          <th scope="col"><span class="sr">Ações</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="doctor in doctors" :key="doctor.id">
          <td data-label="Nome">{{ doctor.name }}</td>
          <td data-label="E-mail">{{ doctor.email }}</td>
          <td data-label="Situação">{{ doctorStatusLabel(doctor.status) }}</td>
          <td>
            <div class="row-actions">
              <button class="btn btn-s btn-ghost" type="button" @click="newLink(doctor)">Novo link</button>
              <button class="btn btn-s btn-ghost" type="button" @click="remove(doctor)">Remover</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script>
/** Os médicos, que só o admin vê: cadastrar dá um link de uso único para o médico criar a própria senha; um link novo
 * para quem já entra troca a senha dele. O link só aparece aqui, na hora: a API guarda só o hash. */
import { doctors as doctorsApi } from '@/api';
import PageState from '@/components/PageState.vue';
import { doctorPayload, doctorStatusLabel, doctorWhatsappLink, formatDateTime, shortName } from '@/format';
import { fire } from '@/plugins/swal';

const blankForm = () => ({ name: '', email: '' });

export default {
  components: { PageState },
  data() {
    return {
      doctors: [], form: blankForm(), invite: null, copied: false, copyError: '', error: '', loadError: '',
      loading: true, sending: false
    };
  },
  computed: {
    state() {
      if (this.loading) return { kind: 'loading', message: 'Buscando os médicos…', detail: '' };
      if (this.loadError) return { kind: 'error', message: 'Os médicos não carregaram.', detail: this.loadError };
      if (!this.doctors.length) return { kind: 'empty', message: 'Nenhum médico cadastrado ainda.', detail: '' };
      return null;
    }
  },
  created() {
    this.load();
  },
  methods: {
    doctorStatusLabel,
    doctorWhatsappLink,
    formatDateTime,
    shortName,
    async load() {
      try {
        this.doctors = await doctorsApi.list();
      } catch (error) {
        this.loadError = error.message;
      } finally {
        this.loading = false;
      }
    },
    show(name, invite) {
      this.invite = { name, ...invite };
      this.copied = false;
      this.copyError = '';
    },
    async submit() {
      this.error = '';
      this.sending = true;
      try {
        const { doctor, link, expiresAt } = await doctorsApi.create(doctorPayload(this.form));
        this.form = blankForm();
        this.show(doctor.name, { link, expiresAt });
        await this.load();
      } catch (error) {
        this.error = error.message;
      } finally {
        this.sending = false;
      }
    },
    async newLink(doctor) {
      if (doctor.status === 'active') {
        const asked = await fire({
          icon: 'warning', showCancelButton: true, confirmButtonText: 'Gerar link',
          title: `O link novo troca a senha de ${shortName(doctor.name)}. Seguir?`
        });
        if (!asked.isConfirmed) return;
      }
      try {
        this.show(doctor.name, await doctorsApi.invite(doctor.id));
        await this.load();
      } catch (error) {
        fire({ icon: 'error', title: 'Não foi possível gerar o link', text: error.message });
      }
    },
    async remove(doctor) {
      const asked = await fire({
        icon: 'warning', showCancelButton: true, confirmButtonText: 'Remover', title: `Remover ${doctor.name}?`
      });
      if (!asked.isConfirmed) return;
      try {
        await doctorsApi.remove(doctor.id);
        if (this.invite?.name === doctor.name) this.invite = null;
        await this.load();
      } catch (error) {
        fire({ icon: 'error', title: 'Não foi possível remover', text: error.message });
      }
    },
    async copy() {
      try {
        await navigator.clipboard.writeText(this.invite.link);
        this.copied = true;
      } catch {
        this.copyError = 'Não deu para copiar: selecione o link e copie à mão.';
      }
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.form, .panel { margin-bottom: $space-5; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: $space-4; margin: $space-3 0; }
.panel { display: flex; flex-direction: column; gap: $space-2; }
.actions { display: flex; flex-wrap: wrap; gap: $space-3; }
.row-actions { display: flex; gap: $space-2; justify-content: flex-end; }
</style>
