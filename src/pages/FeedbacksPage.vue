<template>
  <div class="head">
    <div class="hint">Feedbacks</div>
    <h1 class="h">O que médicos e pacientes acharam</h1>
  </div>

  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <section v-else class="blk" aria-label="Feedbacks">
    <p class="summary">{{ feedbackSummary(feedbacks) }}</p>
    <div class="scroll">
      <table class="table cards">
        <thead>
          <tr>
            <th scope="col">Data e hora</th>
            <th scope="col">Nome</th>
            <th scope="col">Perfil</th>
            <th scope="col">Nota</th>
            <th scope="col">Comentário</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="feedback in feedbacks" :key="feedback.id">
            <td class="when">{{ formatDateTime(feedback.createdAt) }}</td>
            <td class="who">{{ feedback.name }}</td>
            <td class="role">{{ roleLabel(feedback.role) }}</td>
            <td class="rating">{{ ratingLabel(feedback.rating) }}</td>
            <td class="comment">{{ feedback.comment || '—' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script>
/** Os feedbacks de médicos e pacientes, o mais novo em cima, com a média das notas. Só o admin vê. */
import { feedbacks as feedbacksApi } from '@/api';
import PageState from '@/components/PageState.vue';
import { feedbackSummary, formatDateTime, ratingLabel, roleLabel } from '@/format';

export default {
  components: { PageState },
  data() {
    return { feedbacks: [], loadError: '', loading: true };
  },
  computed: {
    state() {
      if (this.loading) return { kind: 'loading', message: 'Buscando os feedbacks…', detail: '' };
      if (this.loadError) return { kind: 'error', message: 'Os feedbacks não carregaram.', detail: this.loadError };
      if (!this.feedbacks.length) return { kind: 'empty', message: 'Nenhum feedback ainda.', detail: '' };
      return null;
    }
  },
  async created() {
    try {
      this.feedbacks = await feedbacksApi.list();
    } catch (error) {
      this.loadError = error.message;
    } finally {
      this.loading = false;
    }
  },
  methods: {
    feedbackSummary,
    formatDateTime,
    ratingLabel,
    roleLabel
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.summary { margin: 0 0 $space-3; font-weight: $font-weight-semibold; }
.scroll { overflow-x: auto; }
.table td { vertical-align: top; }  // ao lado de um comentário longo, cada linha começa no topo
.when, .rating { white-space: nowrap; font-variant-numeric: tabular-nums; }
// O comentário guarda as quebras de linha de quem escreveu e quebra palavras longas em vez de alargar a tela.
.comment { white-space: pre-line; overflow-wrap: anywhere; min-width: 16rem; }
@include below('mobile') {
  .table.cards tr { display: grid; grid-template-columns: 1fr auto; column-gap: $space-3; }
  .table.cards td { display: block; padding: 0; text-align: left; }
  .who { grid-area: 1 / 1; font-weight: $font-weight-semibold; }
  .when { grid-area: 1 / 2; color: $neutral-700; }
  .role, .rating { color: $neutral-700; }
  .comment { grid-column: 1 / -1; min-width: 0; }
}
</style>
