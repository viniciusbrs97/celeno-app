<template>
  <div class="state" :class="`state--${kind}`">
    <span class="state-eyebrow">{{ eyebrow }}</span>
    <p class="state-message">{{ message }}</p>
    <p v-if="detail" class="state-detail">{{ detail }}</p>
    <slot />
  </div>
</template>

<script>
/**
 * Loading, empty, not-built-yet and broken — the four things a screen shows when
 * it has no data, kept apart because they mean different things to the reader.
 * "The API does not serve this yet" is not an error and must not look like one;
 * "nothing is measurable yet" is a correct answer, not a failure.
 */
const EYEBROWS = { loading: 'carregando', empty: 'sem dados',
                   pending: 'ainda não construído', error: 'falhou' };

export default {
  props: {
    kind: { type: String, required: true,
            validator: (kind) => ['loading', 'empty', 'pending', 'error'].includes(kind) },
    message: { type: String, required: true },
    detail: { type: String, default: '' }
  },
  computed: {
    eyebrow() {
      return EYEBROWS[this.kind];
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

// Carregando, sem dados e "ainda não construído" são o tracejado neutro: nenhum deles é falha.
// Só o erro ganha cor.
.state {
  display: flex; flex-direction: column; gap: $space-2;
  padding: $space-6;
  border: 1.5px dashed $neutral-400; border-radius: $radius-lg; background: $neutral-white;
}
.state-eyebrow { @include font-overline; color: $neutral-700; }
.state-message { margin: 0; font-size: $font-size-body; color: $neutral-900; }
.state-detail  { margin: 0; color: $neutral-700; max-width: 60ch; }

.state--error { border-style: solid; border-color: $feedback-error; background: $feedback-error-light; }
.state--error .state-eyebrow { color: $feedback-error; }
</style>
