<template>
  <form @submit.prevent="submit">
    <div class="head">
      <div class="hint">{{ patient ? 'Editar paciente' : 'Novo paciente' }}</div>
      <h1 class="h">{{ form.name || 'Sem nome ainda' }}</h1>
    </div>

    <section class="blk" aria-label="Cadastro">
      <div class="grid">
        <div class="field">
          <label for="name">Nome completo <span class="req">*</span></label>
          <input id="name" v-model="form.name" class="in" required maxlength="255" autocomplete="off">
        </div>
        <div class="field">
          <label for="email">E-mail</label>
          <input id="email" v-model="form.email" class="in" type="email" maxlength="255" autocomplete="off">
          <span class="ghost">Para o convite. Cada paciente precisa do seu.</span>
        </div>
        <div class="field">
          <label for="heightM">Altura em metros <span class="req">*</span></label>
          <input id="heightM" v-model="form.heightM" class="in" inputmode="decimal" placeholder="1,65" required>
        </div>
      </div>
      <div class="grid">
        <div class="field">
          <label for="diseases">Doenças pré-existentes</label>
          <v-autocomplete id="diseases" v-model="form.diseaseIds" :items="diseases" :item-title="diseaseLabel"
                          item-value="id" :custom-filter="matchesDisease" multiple chips closable-chips
                          auto-select-first clear-on-select variant="outlined" density="comfortable" hide-details
                          no-data-text="Não achou? Cadastre na aba Doenças." placeholder="Busque pelo CID ou pelo nome" />
        </div>
        <div class="field">
          <label for="medications">Medicações em uso</label>
          <v-autocomplete id="medications" v-model="form.medicationIds" :items="medications"
                          :item-title="medicationLabel" item-value="id" :custom-filter="matchesMedication" multiple
                          chips closable-chips auto-select-first clear-on-select variant="outlined" density="comfortable"
                          hide-details
                          no-data-text="Não achou? Cadastre na aba Medicações." placeholder="Busque pelo nome" />
        </div>
      </div>
      <label class="check">
        <input v-model="form.nutritionist" type="checkbox">
        Acompanha com nutricionista
      </label>
    </section>

    <p v-if="error" class="err">{{ error }}</p>
    <div class="actions">
      <button class="btn" type="submit" :disabled="sending">{{ sending ? 'Salvando…' : 'Salvar' }}</button>
      <button class="btn btn-ghost" type="button" @click="$router.back()">Cancelar</button>
    </div>
  </form>
</template>

<script>
/** O formulário do paciente, o mesmo para criar e para editar: a API recebe o corpo inteiro nos dois casos. */
import { patients as patientsApi } from '@/api';
import { diseaseLabel, diseaseMatches, formatDecimal, matchesFilter, medicationLabel, patientPayload } from '@/format';
import { saved as notifySaved } from '@/plugins/swal';

const blankForm = () => ({ name: '', email: '', heightM: '', diseaseIds: [], medicationIds: [], nutritionist: false });

export default {
  props: {
    patient: { type: Object, default: null },
    // As listas da médica, de onde a ficha escolhe.
    diseases: { type: Array, default: () => [] },
    medications: { type: Array, default: () => [] }
  },
  emits: ['saved'],
  data() {
    return { form: blankForm(), error: '', sending: false };
  },
  created() {
    if (this.patient) this.form = this.formOf(this.patient);
  },
  methods: {
    diseaseLabel,
    medicationLabel,
    // O filtro da busca: a doença pelo CID ou pelo nome; a medicação pelo rótulo; nos dois, sem ligar para acento.
    matchesDisease(_title, typed, item) {
      return diseaseMatches(item.raw, typed);
    },
    matchesMedication(title, typed) {
      return matchesFilter({ name: title }, typed);
    },
    formOf(patient) {
      return {
        name: patient.name,
        email: patient.email || '',
        heightM: formatDecimal(patient.heightM, 2),
        diseaseIds: patient.diseases.map((disease) => disease.id),
        medicationIds: patient.medications.map((medication) => medication.id),
        nutritionist: patient.nutritionist
      };
    },
    async submit() {
      this.error = '';
      const body = patientPayload(this.form);
      if (body.heightM === null || body.heightM < 0.5 || body.heightM > 2.5) {
        this.error = 'A altura vai em metros, entre 0,50 e 2,50.';
        return;
      }
      this.sending = true;
      try {
        const saved = this.patient
          ? await patientsApi.update(this.patient.id, body)
          : await patientsApi.create(body);
        notifySaved();
        this.$emit('saved', saved);
      } catch (error) {
        this.error = error.message;
      } finally {
        this.sending = false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: $space-4; margin-bottom: $space-4; }
.check { display: inline-flex; align-items: center; gap: $space-3; min-height: 44px; cursor: pointer; }
.check input { width: 22px; height: 22px; }
.actions { display: flex; gap: $space-2; }
</style>
