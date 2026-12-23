<template>
  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <PatientRead v-else-if="view === 'read'" :patient="patient" :is-doctor="isDoctor" @deleted="goToList" />
  <PatientForm v-else :patient="patient" @saved="goToPatient" />
</template>

<script>
/**
 * O paciente: a leitura (patient-detail) ou o formulário, para criar (patient-new) ou editar (patient-edit).
 * Qual dos dois vem do `meta.mode` da rota; o paciente vem da API, pelo id da URL.
 */
import { mapStores } from 'pinia';

import { patients as patientsApi } from '@/api';
import PageState from '@/components/PageState.vue';
import PatientForm from '@/components/patient/PatientForm.vue';
import PatientRead from '@/components/patient/PatientRead.vue';
import { useSessionStore } from '@/stores/session';

export default {
  components: { PageState, PatientForm, PatientRead },
  data() {
    return { patient: null, loadError: '' };
  },
  computed: {
    ...mapStores(useSessionStore),
    patientId() {
      return this.$route.params.patientId;
    },
    isDoctor() {
      return this.sessionStore.me?.role === 'doctor';
    },
    view() {
      if (this.$route.meta.mode === 'read') return 'read';
      return 'form';
    },
    state() {
      if (this.loadError) return { kind: 'error', message: 'O paciente não carregou.', detail: this.loadError };
      const waiting = this.patientId && !this.patient;
      if (waiting) return { kind: 'loading', message: 'Buscando o paciente…', detail: '' };
      return null;
    }
  },
  created() {
    this.load();
  },
  methods: {
    async load() {
      if (!this.patientId) return;
      try {
        this.patient = await patientsApi.get(this.patientId);
      } catch (error) {
        this.loadError = error.message;
      }
    },
    goToPatient(patient) {
      this.$router.push({ name: 'patient-detail', params: { patientId: patient.id } });
    },
    goToList() {
      this.$router.push({ name: 'patients' });
    }
  }
};
</script>
