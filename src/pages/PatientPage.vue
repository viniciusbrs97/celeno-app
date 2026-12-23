<template>
  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <PatientRead v-else-if="view === 'read'" :patient="patient" :follow-ups="followUps" :pens="pens"
               :is-doctor="isDoctor" @deleted="goToList" @changed="loadFollowUps" />
  <PatientForm v-else :patient="patient" :diseases="diseases" :medications="medications" @saved="goToPatient" />
</template>

<script>
/**
 * O paciente: a leitura (patient-detail) ou o formulário, para criar (patient-new) ou editar (patient-edit).
 * Qual dos dois vem do `meta.mode` da rota; o paciente vem da API, pelo id da URL.
 */
import { mapStores } from 'pinia';

import { diseases as diseasesApi, medications as medicationsApi, patients as patientsApi } from '@/api';
import PageState from '@/components/PageState.vue';
import PatientForm from '@/components/patient/PatientForm.vue';
import PatientRead from '@/components/patient/PatientRead.vue';
import { fire } from '@/plugins/swal';
import { useSessionStore } from '@/stores/session';

export default {
  components: { PageState, PatientForm, PatientRead },
  data() {
    return { patient: null, followUps: [], pens: [], diseases: [], medications: [], loaded: false, loadError: '' };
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
      if (!this.loaded && this.patientId) return { kind: 'loading', message: 'Buscando o paciente…', detail: '' };
      if (!this.loaded) return { kind: 'loading', message: 'Abrindo o formulário…', detail: '' };
      return null;
    }
  },
  created() {
    this.load();
  },
  methods: {
    async load() {
      try {
        if (this.view === 'form') {
          // O formulário escolhe das listas da médica.
          const [patient, diseases, medications] = await Promise.all([
            this.patientId ? patientsApi.get(this.patientId) : null, diseasesApi.list(), medicationsApi.list()
          ]);
          Object.assign(this, { patient, diseases, medications });
        } else {
          // As canetas são da lista da médica: o paciente não as pede. O lançamento só escolhe caneta.
          const [patient, followUps, pens] = await Promise.all([
            patientsApi.get(this.patientId), patientsApi.followUps(this.patientId), this.isDoctor ? this.loadPens() : []
          ]);
          Object.assign(this, { patient, followUps, pens });
        }
        this.loaded = true;
      } catch (error) {
        this.loadError = error.message;
      }
    },
    async loadPens() {
      const all = await medicationsApi.list();
      return all.filter((medication) => medication.category === 'pen');
    },
    async loadFollowUps() {
      try {
        this.followUps = await patientsApi.followUps(this.patientId);
      } catch (error) {
        fire({ icon: 'error', title: 'Os lançamentos não carregaram', text: error.message });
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
