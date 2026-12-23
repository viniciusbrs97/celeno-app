<template>
  <div class="head">
    <div class="head-row">
      <div>
        <div class="hint">Paciente</div>
        <h1 class="h">{{ patient.name }}</h1>
      </div>
      <div v-if="isDoctor" class="actions">
        <router-link class="btn btn-s" :to="{ name: 'patient-edit', params: { patientId: patient.id } }">
          Editar
        </router-link>
        <button class="btn btn-s btn-ghost" type="button" @click="remove">Apagar</button>
      </div>
    </div>
  </div>

  <section class="blk summary" aria-label="Agora">
    <div>
      <div class="hint">Peso atual</div>
      <div class="big">{{ last ? `${formatDecimal(last.weightKg, 1)} kg` : '—' }}</div>
    </div>
    <div>
      <div class="hint">IMC atual</div>
      <div class="big">{{ last ? formatDecimal(last.bmi, 1) : '—' }}</div>
    </div>
    <div>
      <div class="hint">Último lançamento</div>
      <div class="big">{{ last ? formatDate(last.date) : '—' }}</div>
    </div>
  </section>

  <section v-if="followUps.length" class="blk" aria-label="Evolução">
    <h2>Evolução</h2>
    <EvolutionChart :follow-ups="followUps" />
  </section>

  <FollowUps :patient="patient" :follow-ups="followUps" :pens="pens" :is-doctor="isDoctor"
             @changed="$emit('changed')" />

  <InvitePanel v-if="isDoctor" :patient="patient" />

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
/** A página do paciente: o agora, o gráfico, os lançamentos e o cadastro. A médica vê também editar, apagar e
 * lançar; o paciente só lê. */
import { patients as patientsApi } from '@/api';
import EvolutionChart from '@/components/patient/EvolutionChart.vue';
import FollowUps from '@/components/patient/FollowUps.vue';
import InvitePanel from '@/components/patient/InvitePanel.vue';
import { byDate } from '@/evolution';
import { formatDate, formatDecimal } from '@/format';
import { fire } from '@/plugins/swal';

export default {
  components: { EvolutionChart, FollowUps, InvitePanel },
  props: {
    patient: { type: Object, required: true },
    followUps: { type: Array, default: () => [] },
    pens: { type: Array, default: () => [] },
    isDoctor: { type: Boolean, default: false }
  },
  emits: ['deleted', 'changed'],
  computed: {
    last() {
      return byDate(this.followUps).at(-1) || null;
    }
  },
  methods: {
    formatDate,
    formatDecimal,
    lines(text) {
      return (text || '').split('\n').map((line) => line.trim()).filter(Boolean);
    },
    async remove() {
      const asked = await fire({
        icon: 'warning', showCancelButton: true, confirmButtonText: 'Apagar',
        title: `Apagar ${this.patient.name}?`,
        text: 'Apaga o cadastro, os lançamentos, o acesso e o registro de acessos. Não dá para desfazer.'
      });
      if (!asked.isConfirmed) return;
      try {
        await patientsApi.remove(this.patient.id, true);
        this.$emit('deleted');
      } catch (error) {
        fire({ icon: 'error', title: 'Não foi possível apagar', text: error.message });
      }
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.actions { display: flex; gap: $space-2; }
.line { display: block; }
.summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: $space-4; }
.big { font-size: $font-size-title; font-weight: $font-weight-bold; }
.blk + .blk { margin-top: $space-4; }
</style>
