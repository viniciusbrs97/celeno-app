<template>
  <div class="pw">
    <input :id="id" class="in" :type="shown ? 'text' : 'password'" :value="modelValue" :autocomplete="autocomplete"
           :required="required" @input="$emit('update:modelValue', $event.target.value)">
    <button type="button" class="pw-toggle" :aria-controls="id" :aria-pressed="shown ? 'true' : 'false'"
            @click="shown = !shown">
      {{ shown ? 'Ocultar' : 'Mostrar' }}
    </button>
  </div>
</template>

<script>
/** Um campo de senha com o botão de mostrar o que se digita. O `id` liga o <label> da tela ao campo. */
export default {
  props: {
    id: { type: String, required: true },
    modelValue: { type: String, default: '' },
    autocomplete: { type: String, default: 'current-password' },
    required: { type: Boolean, default: false }
  },
  emits: ['update:modelValue'],
  data() {
    return { shown: false };
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.pw { position: relative; }
.pw .in { padding-right: 96px; }
.pw-toggle {
  position: absolute; top: 1px; right: 1px; bottom: 1px; min-width: 88px; padding: 0 $space-3;
  border: 0; border-radius: 0 $radius-md $radius-md 0; background: transparent;
  color: $primary-700; font: inherit; font-size: $font-size-label; font-weight: $font-weight-semibold; cursor: pointer;
}
.pw-toggle:hover { background: $neutral-100; }
.pw-toggle:focus-visible { outline: 2px solid $primary-600; outline-offset: -2px; }
</style>
