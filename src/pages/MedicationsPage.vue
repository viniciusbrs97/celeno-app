<template>
  <div class="head">
    <div class="hint">Medicações</div>
    <h1 class="h">As canetas e as outras medicações</h1>
  </div>

  <form class="blk form" @submit.prevent="submit">
    <h2>{{ editing ? `Editar ${editing.name}` : 'Nova medicação' }}</h2>
    <div class="grid">
      <div class="field">
        <label for="category">Categoria <span class="req">*</span></label>
        <select id="category" v-model="form.category" class="in">
          <option value="pen">Caneta</option>
          <option value="general">Geral</option>
        </select>
      </div>
      <div class="field">
        <label for="name">Nome comercial <span class="req">*</span></label>
        <input id="name" v-model="form.name" class="in" required maxlength="100"
               :placeholder="isPen ? 'Ozempic' : 'Rybelsus'">
      </div>
      <div v-if="!isPen" class="field">
        <label for="route">Via <span class="req">*</span></label>
        <select id="route" v-model="form.route" class="in" required>
          <option value="" disabled>Escolha</option>
          <option v-for="route in ROUTES" :key="route.value" :value="route.value">{{ route.label }}</option>
        </select>
      </div>
      <div v-if="!isPen" class="field">
        <label for="unit">Unidade</label>
        <select id="unit" v-model="form.unit" class="in">
          <option v-for="unit in UNITS" :key="unit" :value="unit">{{ unit }}</option>
        </select>
      </div>
      <div class="field">
        <label for="concentrations">
          {{ isPen ? 'Doses em mg' : 'Concentrações' }} <span v-if="isPen" class="req">*</span>
        </label>
        <input id="concentrations" v-model="form.concentrations" class="in" :required="isPen" inputmode="decimal"
               :placeholder="isPen ? '0,25; 0,5; 1' : '3; 7; 14'">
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
  <template v-else>
    <section class="blk list" aria-labelledby="pens-title">
      <h2 id="pens-title">Canetas</h2>
      <p v-if="!pens.length" class="ghost">Nenhuma caneta cadastrada ainda.</p>
      <table v-else class="table cards">
        <thead>
          <tr>
            <th scope="col">Nome</th>
            <th scope="col">Doses</th>
            <th scope="col"><span class="sr">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="medication in pens" :key="medication.id">
            <td class="name" data-label="Nome">{{ medication.name }}</td>
            <td data-label="Doses">{{ formatConcentrations(medication) }}</td>
            <td>
              <div class="row-actions">
                <button class="btn btn-s btn-ghost" type="button" @click="edit(medication)">Editar</button>
                <button class="btn btn-s btn-ghost" type="button" @click="remove(medication)">Apagar</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="blk list" aria-labelledby="general-title">
      <h2 id="general-title">Gerais</h2>
      <p v-if="!general.length" class="ghost">Nenhuma medicação geral cadastrada ainda.</p>
      <table v-else class="table cards">
        <thead>
          <tr>
            <th scope="col">Nome</th>
            <th scope="col">Via</th>
            <th scope="col">Concentrações</th>
            <th scope="col"><span class="sr">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="medication in general" :key="medication.id">
            <td class="name" data-label="Nome">{{ medication.name }}</td>
            <td data-label="Via">{{ routeLabel(medication.route) }}</td>
            <td data-label="Concentrações">{{ formatConcentrations(medication) }}</td>
            <td>
              <div class="row-actions">
                <button class="btn btn-s btn-ghost" type="button" @click="edit(medication)">Editar</button>
                <button class="btn btn-s btn-ghost" type="button" @click="remove(medication)">Apagar</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </template>
</template>

<script>
/** A lista de medicações da médica, em duas categorias: as canetas (o nome e as doses em mg, escolhidas depois em cada
 * lançamento) e as gerais (o nome comercial, a via e as concentrações). A ficha do paciente escolhe das duas. */
import { medications as medicationsApi } from '@/api';
import PageState from '@/components/PageState.vue';
import {
  ROUTES, UNITS, concentrationsProblem, concentrationsText, formatConcentrations, medicationPayload
} from '@/format';
import { fire, saved } from '@/plugins/swal';

const blankForm = () => ({ category: 'pen', name: '', route: '', unit: 'mg', concentrations: '' });

export default {
  components: { PageState },
  data() {
    return {
      medications: [], form: blankForm(), editing: null, error: '', loadError: '', loading: true, sending: false,
      ROUTES, UNITS
    };
  },
  computed: {
    isPen() {
      return this.form.category === 'pen';
    },
    pens() {
      return this.medications.filter((medication) => medication.category === 'pen');
    },
    general() {
      return this.medications.filter((medication) => medication.category === 'general');
    },
    state() {
      if (this.loading) return { kind: 'loading', message: 'Buscando as medicações…', detail: '' };
      if (this.loadError) return { kind: 'error', message: 'As medicações não carregaram.', detail: this.loadError };
      return null;
    }
  },
  created() {
    this.load();
  },
  methods: {
    formatConcentrations,
    routeLabel(value) {
      return ROUTES.find((route) => route.value === value)?.label ?? value;
    },
    async load() {
      try {
        this.medications = await medicationsApi.list();
      } catch (error) {
        this.loadError = error.message;
      } finally {
        this.loading = false;
      }
    },
    edit(medication) {
      this.editing = medication;
      this.error = '';
      this.form = {
        category: medication.category,
        name: medication.name,
        route: medication.category === 'pen' ? '' : medication.route,
        unit: medication.unit || 'mg',
        concentrations: concentrationsText(medication.concentrations)
      };
    },
    reset() {
      this.editing = null;
      this.error = '';
      this.form = blankForm();
    },
    async submit() {
      this.error = concentrationsProblem(this.form.concentrations);
      if (this.error) return;
      const body = medicationPayload(this.form);
      if (this.isPen && !body.concentrations.length) {
        this.error = 'Escreva ao menos uma dose, em mg.';
        return;
      }
      this.sending = true;
      try {
        if (this.editing) await medicationsApi.update(this.editing.id, body);
        else await medicationsApi.create(body);
        this.reset();
        saved();
        await this.load();
      } catch (error) {
        this.error = error.message;
      } finally {
        this.sending = false;
      }
    },
    async remove(medication) {
      const asked = await fire({
        icon: 'warning', showCancelButton: true, confirmButtonText: 'Apagar', title: `Apagar ${medication.name}?`,
        text: medication.category === 'pen'
          ? 'Os lançamentos que já usaram esta caneta continuam com o nome e a dose.'
          : ''
      });
      if (!asked.isConfirmed) return;
      try {
        await medicationsApi.remove(medication.id);
        if (this.editing?.id === medication.id) this.reset();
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
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: $space-4; margin: $space-3 0; }
.actions { display: flex; gap: $space-2; }
.list { margin-bottom: $space-5; }
.list h2 { margin-bottom: $space-2; }
.name { font-weight: $font-weight-semibold; }
.row-actions { display: flex; gap: $space-2; justify-content: flex-end; }
</style>
