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
          <span v-if="!patient.diseases.length">—</span>
          <span v-for="disease in patient.diseases" :key="disease.id" class="line">{{ diseaseLabel(disease) }}</span>
        </dd>
      </div>
      <div>
        <dt>Medicações em uso</dt>
        <dd>
          <span v-if="!patient.medications.length">—</span>
          <span v-for="medication in patient.medications" :key="medication.id" class="line">
            {{ medicationLabel(medication) }}
          </span>
        </dd>
      </div>
    </dl>
  </section>
</template>

<script>
/** O cadastro do paciente, em leitura: na página dele e no relatório. */
import { diseaseLabel, formatDecimal, medicationLabel } from '@/format';

export default {
  props: {
    patient: { type: Object, required: true }
  },
  methods: {
    diseaseLabel,
    formatDecimal,
    medicationLabel
  }
};
</script>

<style scoped lang="scss">
.line { display: block; }
</style>
