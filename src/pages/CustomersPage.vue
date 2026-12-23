<template>
  <div class="head head-row">
    <div>
      <div class="hint">Clientes</div>
      <h1 class="h">{{ shown.length }} de {{ customers.length }}</h1>
    </div>
    <router-link class="btn" :to="{ name: 'customer-new' }">+ Novo cliente</router-link>
  </div>

  <div class="field search">
    <label for="filter">Filtrar por nome ou código</label>
    <input id="filter" v-model.trim="filter" class="in" type="search" placeholder="Santa Rita, ERP-0042…">
  </div>

  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <ul v-else class="rows blk">
    <li v-for="customer in shown" :key="customer.id">
      <router-link :to="{ name: 'customer-detail', params: { customerId: customer.id } }">
        <span>{{ customer.name }}</span>
        <span class="ghost">{{ customer.code || '—' }}</span>
      </router-link>
    </li>
  </ul>
</template>

<script>
/** A lista de clientes, filtrada na tela: a API ainda não filtra. */
import { customers as customersApi } from '@/api';
import PageState from '@/components/PageState.vue';
import { matchesFilter } from '@/format';

export default {
  components: { PageState },
  data() {
    return { customers: [], filter: '', loadError: '', loading: true };
  },
  computed: {
    shown() {
      return this.customers.filter((customer) => matchesFilter(customer, this.filter));
    },
    // Carregando, erro e vazio são coisas diferentes para quem lê: o PageState as separa.
    state() {
      if (this.loading) return { kind: 'loading', message: 'Buscando os clientes…', detail: '' };
      if (this.loadError) return { kind: 'error', message: 'Os clientes não carregaram.', detail: this.loadError };
      if (!this.customers.length) {
        return { kind: 'empty', message: 'Nenhum cliente cadastrado ainda.', detail: 'Comece pelo "+ Novo cliente".' };
      }
      if (!this.shown.length) return { kind: 'empty', message: 'Nenhum cliente bate com o filtro.', detail: '' };
      return null;
    }
  },
  created() {
    this.load();
  },
  methods: {
    async load() {
      try {
        this.customers = await customersApi.list();
      } catch (error) {
        this.loadError = error.message;
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.search { max-width: 360px; margin-bottom: $space-4; }
.rows.blk { padding: 0; overflow: hidden; }
</style>
