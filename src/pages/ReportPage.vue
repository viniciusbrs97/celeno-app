<template>
  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <article v-else class="report">
    <div class="head-row">
      <div>
        <div class="hint">{{ UNIT_NAME }}</div>
        <h1 class="h">Relatório de evolução</h1>
      </div>
      <div class="actions no-print">
        <router-link class="btn btn-s btn-ghost" :to="{ name: 'patient-detail', params: { patientId: patient.id } }">
          Voltar
        </router-link>
        <button class="btn btn-s" type="button" @click="print">Imprimir ou salvar PDF</button>
      </div>
    </div>

    <section class="blk" aria-label="Identificação">
      <dl class="data">
        <div>
          <dt>Paciente</dt>
          <dd>{{ patient.name }}</dd>
        </div>
        <div>
          <dt>Médica</dt>
          <dd>{{ patient.doctorName }}</dd>
        </div>
        <div>
          <dt>Período</dt>
          <dd>{{ periodLabel }}</dd>
        </div>
      </dl>
    </section>

    <section class="blk summary" aria-label="Redução no período">
      <div>
        <div class="hint">Peso no período</div>
        <div class="big">{{ change ? `${signed(change.weightKg)} kg` : '—' }}</div>
      </div>
      <div>
        <div class="hint">IMC no período</div>
        <div class="big">{{ change ? signed(change.bmi) : '—' }}</div>
      </div>
      <div>
        <div class="hint">Lançamentos</div>
        <div class="big">{{ followUps.length }}</div>
      </div>
    </section>

    <section v-if="followUps.length" class="blk" aria-label="Evolução">
      <h2>Evolução</h2>
      <EvolutionChart :follow-ups="followUps" :animate="false" />
    </section>

    <FollowUps :patient="patient" :follow-ups="followUps" />
    <PatientData :patient="patient" />

    <p class="ghost issued">Emitido em {{ issuedAt }} pelo Celeno.</p>
  </article>
</template>

<script>
/** O relatório de evolução: uma página para imprimir ou salvar em PDF pelo próprio navegador. */
import { patients as patientsApi } from '@/api';
import PageState from '@/components/PageState.vue';
import EvolutionChart from '@/components/patient/EvolutionChart.vue';
import FollowUps from '@/components/patient/FollowUps.vue';
import PatientData from '@/components/patient/PatientData.vue';
import { period, reduction } from '@/evolution';
import { formatDate, formatDateTime, formatDecimal } from '@/format';

const UNIT_NAME = 'Unidade de Saúde e Atenção de Saltinho';

export default {
  components: { EvolutionChart, FollowUps, PageState, PatientData },
  data() {
    return { UNIT_NAME, patient: null, followUps: [], loadError: '', issuedAt: formatDateTime(new Date()) };
  },
  computed: {
    state() {
      if (this.loadError) return { kind: 'error', message: 'O relatório não carregou.', detail: this.loadError };
      if (!this.patient) return { kind: 'loading', message: 'Montando o relatório…', detail: '' };
      return null;
    },
    change() {
      return reduction(this.followUps);
    },
    periodLabel() {
      const range = period(this.followUps);
      if (!range) return 'Sem lançamentos';
      return `${formatDate(range.from)} a ${formatDate(range.to)}`;
    }
  },
  created() {
    this.load();
  },
  methods: {
    async load() {
      const { patientId } = this.$route.params;
      try {
        [this.patient, this.followUps] = await Promise.all([
          patientsApi.get(patientId), patientsApi.followUps(patientId)
        ]);
      } catch (error) {
        this.loadError = error.message;
      }
    },
    signed(value) {
      return `${value > 0 ? '+' : ''}${formatDecimal(value, 1)}`;
    },
    print() {
      window.print();
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.report { display: flex; flex-direction: column; gap: $space-4; }
.actions { display: flex; gap: $space-2; }
.summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: $space-4; }
.big { font-size: $font-size-title; font-weight: $font-weight-bold; }
.issued { margin: 0; }
</style>
