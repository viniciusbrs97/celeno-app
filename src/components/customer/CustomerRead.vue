<template>
  <div class="head">
    <div class="head-row">
      <div>
        <div class="hint">Cliente</div>
        <h1 class="h">{{ customer.name }}</h1>
      </div>
      <div class="actions">
        <router-link class="btn btn-s" :to="{ name: 'customer-edit', params: { customerId: customer.id } }">
          Editar cliente
        </router-link>
        <button class="btn btn-s btn-ghost" type="button" @click="remove">Excluir</button>
      </div>
    </div>
  </div>

  <section v-for="section in sections" :key="section.title" class="blk" :aria-label="section.title">
    <h2>{{ section.title }}</h2>
    <dl class="data">
      <div v-for="item in section.items" :key="item.label">
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value || '—' }}</dd>
      </div>
    </dl>
  </section>

  <section class="blk" aria-label="Unidades">
    <div class="head-row">
      <h2>Unidades</h2>
      <router-link class="btn btn-s btn-ghost" :to="{ name: 'unit-new', params: { customerId: customer.id } }">
        + Nova unidade
      </router-link>
    </div>
    <p v-if="!units.length" class="ghost">Nenhuma unidade ainda.</p>
    <ul v-else class="rows">
      <li v-for="unit in units" :key="unit.id">
        <router-link :to="{ name: 'unit-edit', params: { unitId: unit.id } }">
          <span>{{ unit.name }}</span>
          <span class="ghost">{{ place(unit) }}</span>
        </router-link>
      </li>
    </ul>
  </section>
</template>

<script>
/** A leitura do cliente. Excluir pede confirmação duas vezes: aqui e, com unidades, na própria API
 * (409 deletion-needs-confirmation, que traz as unidades que sairiam junto). */
import { customers as customersApi } from '@/api';
import { formatPhone, formatZipCode, namesLabel } from '@/format';
import { fire } from '@/plugins/swal';

const address = (place) => [
  { label: 'CEP', value: formatZipCode(place.zipCode) },
  { label: 'Logradouro', value: [place.street, place.number].filter(Boolean).join(', ') },
  { label: 'Complemento', value: place.complement },
  { label: 'Bairro', value: place.district },
  { label: 'Cidade', value: `${place.city} / ${place.state}` }
];

export default {
  props: {
    customer: { type: Object, required: true },
    units: { type: Array, default: () => [] }
  },
  emits: ['deleted'],
  computed: {
    isCompany() {
      return this.customer.personType === 'company';
    },
    // O endereço é opcional: a seção só aparece quando o cliente tem.
    sections() {
      const list = [{ title: 'Identificação', items: this.identification() }];
      if (this.customer.address) list.push({ title: 'Endereço', items: address(this.customer.address) });
      return list;
    }
  },
  methods: {
    place(unit) {
      if (!unit.city) return '—';
      return `${unit.city} / ${unit.state}`;
    },
    identification() {
      const items = [
        { label: 'Tipo de pessoa', value: this.isCompany ? 'Pessoa jurídica' : 'Pessoa física' },
        { label: this.isCompany ? 'Razão social' : 'Nome completo', value: this.customer.name }
      ];
      if (this.isCompany) items.push({ label: 'Nome fantasia', value: this.customer.tradeName });
      return [
        ...items,
        { label: 'Código interno', value: this.customer.code },
        { label: 'E-mail', value: this.customer.email },
        { label: 'Celular / WhatsApp', value: formatPhone(this.customer.phone) }
      ];
    },
    async remove() {
      const asked = await fire({
        icon: 'warning', showCancelButton: true,
        title: `Excluir ${this.customer.name}?`,
        text: this.units.length ? `As unidades ${namesLabel(this.units.map((unit) => unit.name))} saem junto.` : ''
      });
      if (!asked.isConfirmed) return;
      try {
        await customersApi.remove(this.customer.id, true);
        this.$emit('deleted');
      } catch (error) {
        fire({ icon: 'error', title: 'Não foi possível excluir', text: error.message });
      }
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.actions { display: flex; gap: $space-2; }
</style>
