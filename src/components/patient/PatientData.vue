<template>
  <section class="blk" aria-label="Cadastro">
    <h2>Cadastro</h2>
    <dl class="data">
      <div>
        <dt>E-mail</dt>
        <dd>{{ patient.email || '—' }}</dd>
      </div>
      <div>
        <dt>Altura</dt>
        <dd>{{ formatDecimal(patient.heightM, 2) }} m</dd>
      </div>
      <div>
        <dt>Acompanha com nutricionista</dt>
        <dd>{{ patient.nutritionist ? 'Sim' : 'Não' }}</dd>
      </div>
      <div>
        <dt>Doenças pré-existentes</dt>
        <dd>
          <span v-if="!lines(patient.conditions).length">—</span>
          <span v-for="condition in lines(patient.conditions)" :key="condition" class="line">{{ condition }}</span>
        </dd>
      </div>
      <div>
        <dt>Medicações em uso</dt>
        <dd>
          <span v-if="!lines(patient.medications).length">—</span>
          <span v-for="medication in lines(patient.medications)" :key="medication" class="line">
            {{ medication }}
          </span>
        </dd>
      </div>
    </dl>
  </section>
</template>

<script>
/** O cadastro do paciente, em leitura: na página dele e no relatório. */
import { formatDecimal } from '@/format';

export default {
  props: {
    patient: { type: Object, required: true }
  },
  methods: {
    formatDecimal,
    lines(text) {
      return (text || '').split('\n').map((line) => line.trim()).filter(Boolean);
    }
  }
};
</script>

<style scoped lang="scss">
.line { display: block; }
</style>
