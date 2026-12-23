<template>
  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <CustomerRead v-else-if="view === 'read'" :customer="customer" :units="units" @deleted="goToList" />
  <CustomerForm v-else :customer="customer" @saved="goToCustomer" />
</template>

<script>
/**
 * O cliente: a leitura (customer-detail) ou o formulário, para criar (customer-new) ou atualizar
 * (customer-edit). Qual dos dois vem do `meta.mode` da rota; o cliente vem da API, pelo id da URL.
 */
import { customers as customersApi } from '@/api';
import CustomerForm from '@/components/customer/CustomerForm.vue';
import CustomerRead from '@/components/customer/CustomerRead.vue';
import PageState from '@/components/PageState.vue';

export default {
  components: { CustomerForm, CustomerRead, PageState },
  data() {
    return { customer: null, units: [], loadError: '' };
  },
  computed: {
    customerId() {
      return this.$route.params.customerId;
    },
    view() {
      if (this.$route.meta.mode === 'create') return 'form';
      if (this.$route.meta.mode === 'read') return 'read';
      return 'form';
    },
    state() {
      if (this.loadError) return { kind: 'error', message: 'O cliente não carregou.', detail: this.loadError };
      const waiting = this.customerId && !this.customer;
      if (waiting) return { kind: 'loading', message: 'Buscando o cliente…', detail: '' };
      return null;
    }
  },
  created() {
    this.load();
  },
  methods: {
    async load() {
      if (!this.customerId) return;
      try {
        this.customer = await customersApi.get(this.customerId);
        this.units = await customersApi.units(this.customerId);
      } catch (error) {
        this.loadError = error.message;
      }
    },
    goToCustomer(customer) {
      this.$router.push({ name: 'customer-detail', params: { customerId: customer.id } });
    },
    goToList() {
      this.$router.push({ name: 'customers' });
    }
  }
};
</script>
