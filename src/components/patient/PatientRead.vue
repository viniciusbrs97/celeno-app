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
/** A leitura do paciente: a médica vê também editar e apagar; o paciente só lê. */
import { patients as patientsApi } from '@/api';
import { formatDecimal } from '@/format';
import { fire } from '@/plugins/swal';

export default {
  props: {
    patient: { type: Object, required: true },
    isDoctor: { type: Boolean, default: false }
  },
  emits: ['deleted'],
  methods: {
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
</style>
