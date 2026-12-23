<template>
  <div class="head">
    <div class="hint">Doenças</div>
    <h1 class="h">As doenças que a ficha do paciente escolhe</h1>
  </div>

  <form class="blk form" @submit.prevent="submit">
    <h2>{{ editing ? `Editar ${diseaseLabel(editing)}` : 'Nova doença' }}</h2>
    <div class="grid">
      <div class="field">
        <label for="cid">CID <span class="req">*</span></label>
        <input id="cid" v-model="form.cid" class="in" required maxlength="10" placeholder="E66" autocapitalize="characters">
        <span class="ghost">Uma letra e dois números, como E66 ou K76.0.</span>
      </div>
      <div class="field">
        <label for="name">Nome <span class="req">*</span></label>
        <input id="name" v-model="form.name" class="in" required maxlength="255" placeholder="Obesidade">
      </div>
    </div>
    <p v-if="error" class="err">{{ error }}</p>
    <div class="actions">
      <button class="btn" type="submit" :disabled="sending">{{ sending ? 'Salvando…' : 'Salvar' }}</button>
      <button v-if="editing" class="btn btn-ghost" type="button" @click="reset">Cancelar</button>
    </div>
  </form>

  <div class="field search">
    <label for="filter">Filtrar por CID ou nome</label>
    <input id="filter" v-model.trim="filter" class="in" type="search" placeholder="E66 ou obesidade…">
    <span class="ghost" aria-live="polite">{{ filter ? `${shown.length} de ${diseases.length}` : '' }}</span>
  </div>

  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <section v-else class="blk" aria-label="Doenças">
    <table class="table cards">
      <thead>
        <tr>
          <th scope="col">CID</th>
          <th scope="col">Nome</th>
          <th scope="col"><span class="sr">Ações</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="disease in shown" :key="disease.id">
          <td class="cid" data-label="CID">{{ disease.cid }}</td>
          <td data-label="Nome">{{ disease.name }}</td>
          <td>
            <div class="row-actions">
              <button class="btn btn-s btn-ghost" type="button" @click="edit(disease)">Editar</button>
              <button class="btn btn-s btn-ghost" type="button" @click="remove(disease)">Apagar</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script>
/** A lista de doenças da médica, pelo CID-10: a ficha do paciente escolhe dela, e assim todas se escrevem igual. */
import { diseases as diseasesApi } from '@/api';
import PageState from '@/components/PageState.vue';
import { diseaseLabel, diseaseMatches, diseasePayload } from '@/format';
import { fire, saved } from '@/plugins/swal';

const blankForm = () => ({ cid: '', name: '' });

export default {
  components: { PageState },
  data() {
    return {
      diseases: [], filter: '', form: blankForm(), editing: null, error: '', loadError: '', loading: true,
      sending: false
    };
  },
  computed: {
    shown() {
      return this.diseases.filter((disease) => diseaseMatches(disease, this.filter));
    },
    state() {
      if (this.loading) return { kind: 'loading', message: 'Buscando as doenças…', detail: '' };
      if (this.loadError) return { kind: 'error', message: 'As doenças não carregaram.', detail: this.loadError };
      if (!this.diseases.length) return { kind: 'empty', message: 'Nenhuma doença cadastrada ainda.', detail: '' };
      if (!this.shown.length) return { kind: 'empty', message: 'Nenhuma doença com esse filtro.', detail: '' };
      return null;
    }
  },
  created() {
    this.load();
  },
  methods: {
    diseaseLabel,
    async load() {
      try {
        this.diseases = await diseasesApi.list();
      } catch (error) {
        this.loadError = error.message;
      } finally {
        this.loading = false;
      }
    },
    edit(disease) {
      this.editing = disease;
      this.error = '';
      this.form = { cid: disease.cid, name: disease.name };
    },
    reset() {
      this.editing = null;
      this.error = '';
      this.form = blankForm();
    },
    async submit() {
      this.error = '';
      this.sending = true;
      try {
        const body = diseasePayload(this.form);
        if (this.editing) await diseasesApi.update(this.editing.id, body);
        else await diseasesApi.create(body);
        this.reset();
        saved();
        await this.load();
      } catch (error) {
        this.error = error.message;
      } finally {
        this.sending = false;
      }
    },
    async remove(disease) {
      const asked = await fire({
        icon: 'warning', showCancelButton: true, confirmButtonText: 'Apagar', title: `Apagar ${diseaseLabel(disease)}?`
      });
      if (!asked.isConfirmed) return;
      try {
        await diseasesApi.remove(disease.id);
        if (this.editing?.id === disease.id) this.reset();
        await this.load();
      } catch (error) {
        fire({ icon: 'error', title: 'Não foi possível apagar', text: error.message });
      }
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.form { margin-bottom: $space-5; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: $space-4; margin: $space-3 0; }
.actions { display: flex; gap: $space-2; }
.search { margin-bottom: $space-4; max-width: 420px; }
.cid { font-weight: $font-weight-semibold; font-variant-numeric: tabular-nums; white-space: nowrap; }
.row-actions { display: flex; gap: $space-2; justify-content: flex-end; }
</style>
