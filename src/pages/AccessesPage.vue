<template>
  <div class="head">
    <div class="hint">Acessos</div>
    <h1 class="h">Os 200 acessos mais recentes</h1>
  </div>

  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <section v-else class="blk" aria-label="Acessos">
    <div class="scroll">
      <table class="table">
        <thead>
          <tr>
            <th scope="col">Data e hora</th>
            <th scope="col">Pessoa</th>
            <th scope="col">O que fez</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="access in accesses" :key="access.id">
            <td class="when">{{ formatDateTime(access.at) }}</td>
            <td>{{ access.userName }}</td>
            <td>{{ accessLabel(access) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script>
/** Quem entrou e quem abriu a ficha de quem, o mais recente em cima. Só a médica vê. */
import { accesses as accessesApi } from '@/api';
import PageState from '@/components/PageState.vue';
import { accessLabel, formatDateTime } from '@/format';

export default {
  components: { PageState },
  data() {
    return { accesses: [], loadError: '', loading: true };
  },
  computed: {
    state() {
      if (this.loading) return { kind: 'loading', message: 'Buscando os acessos…', detail: '' };
      if (this.loadError) return { kind: 'error', message: 'Os acessos não carregaram.', detail: this.loadError };
      if (!this.accesses.length) return { kind: 'empty', message: 'Nenhum acesso registrado ainda.', detail: '' };
      return null;
    }
  },
  async created() {
    try {
      this.accesses = await accessesApi.list();
    } catch (error) {
      this.loadError = error.message;
    } finally {
      this.loading = false;
    }
  },
  methods: {
    accessLabel,
    formatDateTime
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.scroll { overflow-x: auto; }
.table { width: 100%; border-collapse: collapse; }
.table th { @include font-overline; color: $neutral-700; text-align: left; padding: $space-2 $space-3; }
.table td { padding: $space-2 $space-3; border-top: 1px solid $neutral-300; }
.when { white-space: nowrap; font-variant-numeric: tabular-nums; }
</style>
