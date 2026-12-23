<template>
  <form @submit.prevent="submit">
    <div class="head">
      <div class="hint">{{ customer ? 'Editar cliente' : 'Novo cliente' }}</div>
      <h1 class="h">{{ form.name || 'Sem nome ainda' }}</h1>
    </div>

    <section class="blk" aria-label="Identificação">
      <h2>Identificação</h2>
      <div class="grid">
        <div class="field">
          <label for="personType">Tipo de pessoa</label>
          <select id="personType" v-model="form.personType" class="in">
            <option value="individual">Pessoa física</option>
            <option value="company">Pessoa jurídica</option>
          </select>
        </div>
        <div class="field">
          <label for="name">{{ isCompany ? 'Razão social' : 'Nome completo' }} <span class="req">*</span></label>
          <input id="name" v-model.trim="form.name" class="in" required maxlength="255">
        </div>
        <div v-if="isCompany" class="field">
          <label for="tradeName">Nome fantasia</label>
          <input id="tradeName" v-model.trim="form.tradeName" class="in" maxlength="255">
        </div>
        <div class="field">
          <label for="code">Código interno</label>
          <input id="code" v-model.trim="form.code" class="in" maxlength="50" placeholder="ERP-0042">
        </div>
        <div class="field">
          <label for="email">E-mail</label>
          <input id="email" v-model.trim="form.email" class="in" type="email" maxlength="255">
        </div>
        <div class="field">
          <label for="phone">Celular / WhatsApp</label>
          <input id="phone" v-model="form.phone" class="in" placeholder="(66) 99999-0000">
        </div>
      </div>
    </section>

    <section class="blk" aria-label="Endereço">
      <h2>Endereço</h2>
      <p class="ghost">Opcional. Preenchendo qualquer campo, CEP, município e UF passam a ser obrigatórios.</p>
      <div class="grid">
        <div class="field">
          <label for="zipCode">CEP <span v-if="needsAddress" class="req">*</span></label>
          <input id="zipCode" v-model="form.zipCode" class="in" placeholder="78890-000" @blur="fillFromCep">
        </div>
        <div class="field">
          <label for="street">Logradouro</label>
          <input id="street" v-model.trim="form.street" class="in" maxlength="255">
        </div>
        <div class="field">
          <label for="number">Número</label>
          <input id="number" v-model.trim="form.number" class="in" maxlength="20" placeholder="km 742, s/n">
        </div>
        <div class="field">
          <label for="complement">Complemento</label>
          <input id="complement" v-model.trim="form.complement" class="in" maxlength="255">
        </div>
        <div class="field">
          <label for="district">Bairro</label>
          <input id="district" v-model.trim="form.district" class="in" maxlength="255">
        </div>
        <div class="field">
          <label for="state">UF <span v-if="needsAddress" class="req">*</span></label>
          <select id="state" v-model="form.state" class="in" @change="form.city = ''">
            <option value="">—</option>
            <option v-for="state in states" :key="state.abbreviation" :value="state.abbreviation">
              {{ state.abbreviation }} · {{ state.name }}
            </option>
          </select>
        </div>
        <div class="field">
          <label for="city">Município <span v-if="needsAddress" class="req">*</span></label>
          <select id="city" v-model="form.city" class="in" :disabled="!cities.length">
            <option value="">—</option>
            <option v-for="city in cities" :key="city.id" :value="city.name">{{ city.name }}</option>
          </select>
        </div>
      </div>
    </section>

    <p v-if="error" class="err">{{ error }}</p>
    <div class="actions">
      <button class="btn" type="submit" :disabled="sending">{{ sending ? 'Salvando…' : 'Salvar' }}</button>
      <button class="btn btn-ghost" type="button" @click="$router.back()">Cancelar</button>
    </div>
  </form>
</template>

<script>
/**
 * O formulário do cliente, o mesmo para criar e para editar: a API recebe o payload inteiro nos dois
 * casos, e no PUT o que ficar de fora é apagado. UF e município vêm da API (contexto worldwide), então a
 * tela só oferece o que ela aceita.
 */
import { customers as customersApi, places } from '@/api';
import { addressFromCep, customerPayload, formatPhone, formatZipCode, hasAddress } from '@/format';
import { fire } from '@/plugins/swal';

const blankForm = () => ({
  personType: 'individual', name: '', tradeName: '', code: '', email: '', phone: '',
  zipCode: '', street: '', number: '', complement: '', district: '', city: '', state: ''
});

export default {
  props: {
    customer: { type: Object, default: null }
  },
  emits: ['saved'],
  data() {
    return { form: blankForm(), states: [], cities: [], error: '', sending: false };
  },
  computed: {
    isCompany() {
      return this.form.personType === 'company';
    },
    needsAddress() {
      return hasAddress(this.form);
    }
  },
  watch: {
    'form.state': {
      handler(abbreviation) {
        this.loadCities(abbreviation);
      }
    }
  },
  created() {
    if (this.customer) this.form = this.formOf(this.customer);
    this.loadStates();
  },
  methods: {
    formOf(customer) {
      const place = customer.address || {};
      return {
        ...blankForm(),
        personType: customer.personType,
        name: customer.name,
        tradeName: customer.tradeName || '',
        code: customer.code || '',
        email: customer.email || '',
        phone: formatPhone(customer.phone),
        zipCode: formatZipCode(place.zipCode),
        street: place.street || '',
        number: place.number || '',
        complement: place.complement || '',
        district: place.district || '',
        city: place.city || '',
        state: place.state || ''
      };
    },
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
    async fillFromCep() {
      if (!this.form.zipCode) return;
      try {
        const found = await places.address(this.form.zipCode.replace(/\D/g, ''));
        this.form = addressFromCep(this.form, found);
      } catch (error) {
        // CEP desconhecido ou busca fora do ar não trava o cadastro: o endereço se digita à mão.
        fire({ icon: 'info', title: 'Preencha o endereço à mão', text: error.message });
      }
    },
    async submit() {
      this.error = '';
      this.sending = true;
      const body = customerPayload(this.form);
      try {
        const saved = this.customer
          ? await customersApi.update(this.customer.id, body)
          : await customersApi.create(body);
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

.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: $space-4; margin-top: $space-3; }
.actions { display: flex; gap: $space-2; }
</style>
