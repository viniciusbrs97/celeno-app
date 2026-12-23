<template>
  <div class="head">
    <div class="hint">Canetas</div>
    <h1 class="h">As marcas e as doses de cada uma</h1>
  </div>

  <form class="blk form" @submit.prevent="submit">
    <h2>{{ editing ? `Editar ${editing.brand}` : 'Nova caneta' }}</h2>
    <div class="grid">
      <div class="field">
        <label for="brand">Marca <span class="req">*</span></label>
        <input id="brand" v-model="form.brand" class="in" required maxlength="100" placeholder="Ozempic">
      </div>
      <div class="field">
        <label for="doses">Doses em mg <span class="req">*</span></label>
        <input id="doses" v-model="form.doses" class="in" required inputmode="decimal" placeholder="0,25; 0,5; 1">
        <span class="ghost">Separe por ponto e vírgula.</span>
      </div>
    </div>
    <p v-if="error" class="err">{{ error }}</p>
    <div class="actions">
      <button class="btn" type="submit" :disabled="sending">{{ sending ? 'Salvando…' : 'Salvar' }}</button>
      <button v-if="editing" class="btn btn-ghost" type="button" @click="reset">Cancelar</button>
    </div>
  </form>

  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <ul v-else class="rows blk">
    <li v-for="pen in pens" :key="pen.id" class="pen">
      <span>
        <strong>{{ pen.brand }}</strong>
        <span class="ghost doses">{{ formatDoses(pen.dosesMg) }}</span>
      </span>
      <span class="actions">
        <button class="btn btn-s btn-ghost" type="button" @click="edit(pen)">Editar</button>
        <button class="btn btn-s btn-ghost" type="button" @click="remove(pen)">Apagar</button>
      </span>
    </li>
  </ul>
</template>

<script>
/** O catálogo de canetas da médica: a marca e as doses, escolhidas depois em cada lançamento. */
import { pens as pensApi } from '@/api';
import PageState from '@/components/PageState.vue';
import { formatDecimal, formatDoses, penPayload } from '@/format';
import { fire, saved } from '@/plugins/swal';

const blankForm = () => ({ brand: '', doses: '' });

export default {
  components: { PageState },
  data() {
    return { pens: [], form: blankForm(), editing: null, error: '', loadError: '', loading: true, sending: false };
  },
  computed: {
    state() {
      if (this.loading) return { kind: 'loading', message: 'Buscando as canetas…', detail: '' };
      if (this.loadError) return { kind: 'error', message: 'As canetas não carregaram.', detail: this.loadError };
      if (!this.pens.length) return { kind: 'empty', message: 'Nenhuma caneta cadastrada ainda.', detail: '' };
      return null;
    }
  },
  created() {
    this.load();
  },
  methods: {
    formatDoses,
    async load() {
      try {
        this.pens = await pensApi.list();
      } catch (error) {
        this.loadError = error.message;
      } finally {
        this.loading = false;
      }
    },
    edit(pen) {
      this.editing = pen;
      this.error = '';
      this.form = { brand: pen.brand, doses: pen.dosesMg.map((dose) => formatDecimal(dose, 2)).join('; ') };
    },
    reset() {
      this.editing = null;
      this.error = '';
      this.form = blankForm();
    },
    async submit() {
      this.error = '';
      const body = penPayload(this.form);
      if (!body.dosesMg.length) {
        this.error = 'Escreva ao menos uma dose, em mg.';
        return;
      }
      this.sending = true;
      try {
        if (this.editing) await pensApi.update(this.editing.id, body);
        else await pensApi.create(body);
        this.reset();
        saved();
        await this.load();
      } catch (error) {
        this.error = error.message;
      } finally {
        this.sending = false;
      }
    },
    async remove(pen) {
      const asked = await fire({
        icon: 'warning', showCancelButton: true, confirmButtonText: 'Apagar', title: `Apagar ${pen.brand}?`,
        text: 'Os lançamentos que já usaram esta caneta continuam com a marca e a dose.'
      });
      if (!asked.isConfirmed) return;
      try {
        await pensApi.remove(pen.id);
        if (this.editing?.id === pen.id) this.reset();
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
.rows.blk { padding: 0; overflow: hidden; }
.pen { display: flex; align-items: center; justify-content: space-between; gap: $space-3; padding: $space-3; }
.doses { display: block; }
</style>
