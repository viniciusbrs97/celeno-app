<template>
  <form @submit.prevent="submit">
    <div class="head">
      <div class="hint">{{ unit ? 'Editar unidade' : 'Nova unidade' }}</div>
      <h1 class="h">{{ form.name || 'Sem nome ainda' }}</h1>
    </div>

    <section class="blk" aria-label="Unidade">
      <div class="grid">
        <div class="field">
          <label for="name">Nome <span class="req">*</span></label>
          <input id="name" v-model.trim="form.name" class="in" required maxlength="255">
        </div>
        <div class="field">
          <label for="code">Código</label>
          <input id="code" v-model.trim="form.code" class="in" maxlength="50" placeholder="U-01">
        </div>
        <div class="field">
          <label for="state">UF</label>
          <select id="state" v-model="form.state" class="in" @change="form.city = ''">
            <option value="">—</option>
            <option v-for="state in states" :key="state.abbreviation" :value="state.abbreviation">
              {{ state.abbreviation }} · {{ state.name }}
            </option>
          </select>
        </div>
        <div class="field">
          <label for="city">Município</label>
          <select id="city" v-model="form.city" class="in" :disabled="!cities.length">
            <option value="">—</option>
            <option v-for="city in cities" :key="city.id" :value="city.name">{{ city.name }}</option>
          </select>
        </div>
      </div>
      <p class="ghost">UF e município vão aos pares: sem UF, a unidade não diz onde fica.</p>
    </section>

    <p v-if="error" class="err">{{ error }}</p>
    <div class="actions">
      <button class="btn" type="submit" :disabled="sending">{{ sending ? 'Salvando…' : 'Salvar' }}</button>
      <button class="btn btn-ghost" type="button" @click="$router.back()">Cancelar</button>
    </div>
  </form>
</template>

<script>
/** O formulário da unidade, o mesmo para criar e para editar. Criar é `POST /customers/{id}/units`;
 * editar é `PUT /units/{id}`, com o payload inteiro. */
import { customers as customersApi, places, units as unitsApi } from '@/api';
import { unitPayload } from '@/format';

const blankForm = () => ({ name: '', code: '', city: '', state: '' });

export default {
  props: {
    unit: { type: Object, default: null },
    customerId: { type: [String, Number], default: null }
  },
  emits: ['saved'],
  data() {
    return { form: blankForm(), states: [], cities: [], error: '', sending: false };
  },
  watch: {
    'form.state': {
      handler(abbreviation) {
        this.loadCities(abbreviation);
      }
    }
  },
  created() {
    if (this.unit) {
      this.form = {
        name: this.unit.name, code: this.unit.code || '',
        city: this.unit.city || '', state: this.unit.state || ''
      };
    }
    this.loadStates();
  },
  methods: {
    async loadStates() {
      try {
        this.states = await places.states();
      } catch (error) {
        this.error = error.message;
      }
    },
    async loadCities(abbreviation) {
      if (!abbreviation) {
        this.cities = [];
        return;
      }
      try {
        this.cities = await places.cities(abbreviation);
      } catch (error) {
        this.error = error.message;
      }
    },
    async submit() {
      this.error = '';
      this.sending = true;
      const body = unitPayload(this.form);
      try {
        const saved = this.unit
          ? await unitsApi.update(this.unit.id, body)
          : await customersApi.createUnit(this.customerId, body);
        this.$emit('saved', saved);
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

.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: $space-4; }
.actions { display: flex; gap: $space-2; }
</style>
