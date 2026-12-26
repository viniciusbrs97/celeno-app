<template>
  <div class="head">
    <div class="hint">Feedback</div>
    <h1 class="h">Nos deixe um feedback</h1>
  </div>

  <form class="blk form" @submit.prevent="submit">
    <fieldset class="rating">
      <legend>Nota <span class="req">*</span></legend>
      <div class="options">
        <label v-for="(word, index) in ratings" :key="word" class="option" :class="{ on: form.rating === index + 1 }">
          <input v-model="form.rating" type="radio" name="rating" :value="index + 1" required>
          <span class="num">{{ index + 1 }}</span>
          <span class="word">{{ word }}</span>
        </label>
      </div>
    </fieldset>
    <div class="field">
      <label for="comment">Comentário</label>
      <textarea id="comment" v-model="form.comment" class="in" rows="5" maxlength="1000"
                aria-describedby="comment-hint" />
      <span id="comment-hint" class="ghost">Conte como foi usar o Celeno. Não precisa falar da sua saúde.</span>
    </div>
    <p v-if="error" class="err" role="alert">{{ error }}</p>
    <button class="btn" type="submit" :disabled="!canSend">{{ sending ? 'Enviando…' : 'Enviar' }}</button>
  </form>
</template>

<script>
/**
 * O feedback de quem usa: uma nota de 1 a 5 e, se quiser, um comentário. Médico e paciente mandam; o admin lê na aba
 * Feedbacks. Depois de enviado, o botão fica parado até sair da página: um clique a mais não manda outro.
 */
import { mapStores } from 'pinia';

import { feedbacks as feedbacksApi } from '@/api';
import { RATINGS, feedbackPayload } from '@/format';
import { fire } from '@/plugins/swal';
import { homeRoute, useSessionStore } from '@/stores/session';

export default {
  data() {
    return { ratings: RATINGS, form: { rating: null, comment: '' }, sending: false, error: '' };
  },
  computed: {
    ...mapStores(useSessionStore),
    canSend() {
      return Boolean(this.form.rating) && !this.sending;
    }
  },
  methods: {
    async submit() {
      if (!this.canSend) return;
      this.sending = true;
      this.error = '';
      try {
        await feedbacksApi.send(feedbackPayload(this.form));
      } catch (error) {
        this.error = error.message;
        this.sending = false;
        return;
      }
      await fire({ icon: 'success', title: 'Obrigado pelo feedback!' });
      this.$router.push(homeRoute(this.sessionStore.me));
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.rating { border: 0; padding: 0; margin: 0 0 $space-4; min-width: 0; }
// A legenda com a cara dos rótulos dos campos (.field > label).
.rating legend { @include font-overline; padding: 0; margin-bottom: $space-2; color: $neutral-800; }
.rating .req { color: $feedback-error; }
.options { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: $space-2; }
.option {
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: $space-1; min-height: 72px; padding: $space-2; border: 1px solid $neutral-300; border-radius: $radius-md;
  background: $neutral-white; color: $neutral-800; cursor: pointer; text-align: center;
}
.option input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
.option:hover { border-color: $primary-600; }
.option:focus-within { outline: 2px solid $primary-600; outline-offset: 2px; }
// A nota escolhida cheia, na cor da marca: dá para ver de longe, não só pela borda.
.option.on { border-color: $primary-600; background: $primary-600; color: $neutral-white; }
.num { font-size: $font-size-title; font-weight: $font-weight-bold; }
.word { font-size: $font-size-label; }
textarea.in { min-height: 120px; resize: vertical; }
// Alto contraste repinta bordas e fundos: a escolhida ganha o contorno do sistema.
@media (forced-colors: active) {
  .option.on { outline: 3px solid Highlight; outline-offset: 2px; }
}
@include below('mobile') {
  .options { grid-template-columns: 1fr; }
  .option { flex-direction: row; justify-content: flex-start; min-height: 48px; gap: $space-3; }
}
</style>
