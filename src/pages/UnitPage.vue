<template>
  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <UnitForm v-else :unit="unit" :customer-id="customerId" @saved="goBack" />
</template>

<script>
/** A unidade: criar (unit-new, debaixo do cliente) ou editar (unit-edit, pelo id dela). */
import { units as unitsApi } from '@/api';
import PageState from '@/components/PageState.vue';
import UnitForm from '@/components/customer/UnitForm.vue';

export default {
  components: { PageState, UnitForm },
  data() {
    return { unit: null, loadError: '' };
  },
  computed: {
    unitId() {
      return this.$route.params.unitId;
    },
    // Criando, o cliente vem da URL; editando, da própria unidade.
    customerId() {
      return this.$route.params.customerId || this.unit?.customerId;
    },
    state() {
      if (this.loadError) return { kind: 'error', message: 'A unidade não carregou.', detail: this.loadError };
      if (this.unitId && !this.unit) return { kind: 'loading', message: 'Buscando a unidade…', detail: '' };
      return null;
    }
  },
  created() {
    this.load();
  },
  methods: {
    async load() {
      if (!this.unitId) return;
      try {
        this.unit = await unitsApi.get(this.unitId);
      } catch (error) {
        this.loadError = error.message;
      }
    },
    goBack(saved) {
      this.$router.push({ name: 'customer-detail', params: { customerId: saved.customerId } });
    }
  }
};
</script>
