<template>
  <div class="head head-row">
    <div>
      <h1 class="h">Pacientes</h1>
      <p class="ghost count" aria-live="polite">{{ filter ? `${shown.length} de ${patients.length}` : '' }}</p>
    </div>
    <router-link class="btn" :to="{ name: 'patient-new' }">+ Novo paciente</router-link>
  </div>

  <div class="field search">
    <label for="filter">Filtrar por nome</label>
    <input id="filter" v-model.trim="filter" class="in" type="search" placeholder="Maria…">
  </div>

  <PageState v-if="state" :kind="state.kind" :message="state.message" :detail="state.detail" />
  <ul v-else class="rows blk">
    <li v-for="patient in shown" :key="patient.id">
      <router-link :to="{ name: 'patient-detail', params: { patientId: patient.id } }">
        <span>{{ patient.name }}</span>
        <span class="ghost">{{ patient.userId ? 'com acesso' : '' }}</span>
      </router-link>
    </li>
  </ul>
</template>

<script>
/** Os pacientes da médica, filtrados na tela. */
import { patients as patientsApi } from '@/api';
import PageState from '@/components/PageState.vue';
import { matchesFilter } from '@/format';

export default {
  components: { PageState },
  data() {
    return { patients: [], filter: '', loadError: '', loading: true };
  },
  computed: {
    shown() {
      return this.patients.filter((patient) => matchesFilter(patient, this.filter));
    },
    // Carregando, erro e vazio são coisas diferentes para quem lê: o PageState as separa.
    state() {
      if (this.loading) return { kind: 'loading', message: 'Buscando os pacientes…', detail: '' };
      if (this.loadError) return { kind: 'error', message: 'Os pacientes não carregaram.', detail: this.loadError };
      if (!this.patients.length) {
        return { kind: 'empty', message: 'Nenhum paciente cadastrado ainda.', detail: 'Comece pelo "+ Novo paciente".' };
      }
      if (!this.shown.length) return { kind: 'empty', message: 'Nenhum paciente bate com o filtro.', detail: '' };
      return null;
    }
  },
  created() {
    this.load();
  },
  methods: {
    async load() {
      try {
        this.patients = await patientsApi.list();
      } catch (error) {
        this.loadError = error.message;
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.search { max-width: 360px; margin-bottom: $space-4; }
.rows.blk { padding: 0; overflow: hidden; }
.count { margin: 0; }
</style>
