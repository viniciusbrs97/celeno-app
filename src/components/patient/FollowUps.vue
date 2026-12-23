<template>
  <section class="blk" aria-label="Lançamentos">
    <div class="head-row">
      <h2>Lançamentos</h2>
      <button v-if="isDoctor && !form" class="btn btn-s" type="button" @click="startNew">+ Novo lançamento</button>
    </div>

    <form v-if="form" class="form" @submit.prevent="submit">
      <div class="grid">
        <div class="field">
          <label for="date">Data <span class="req">*</span></label>
          <input id="date" v-model="form.date" class="in" type="date" :max="today()" required>
        </div>
        <div class="field">
          <label for="weightKg">Peso em kg <span class="req">*</span></label>
          <input id="weightKg" v-model="form.weightKg" class="in" inputmode="decimal" placeholder="94,5" required>
        </div>
        <div class="field">
          <label for="penId">Caneta</label>
          <select id="penId" v-model="form.penId" class="in" @change="form.doseMg = null">
            <option :value="null">Sem caneta</option>
            <option v-for="pen in pens" :key="pen.id" :value="pen.id">{{ pen.brand }}</option>
          </select>
        </div>
        <div class="field">
          <label for="doseMg">Dose <span v-if="form.penId" class="req">*</span></label>
          <select id="doseMg" v-model="form.doseMg" class="in" :disabled="!form.penId" :required="Boolean(form.penId)">
            <option :value="null">—</option>
            <option v-for="dose in dosesOfChosenPen" :key="dose" :value="dose">{{ formatDoses([dose]) }}</option>
          </select>
        </div>
      </div>
      <p v-if="lostPen && !form.penId" class="ghost">
        A caneta {{ lostPen }} saiu do cadastro: salvando sem escolher outra, este lançamento fica sem caneta.
      </p>
      <p v-if="error" class="err">{{ error }}</p>
      <div class="actions">
        <button class="btn" type="submit" :disabled="sending">{{ sending ? 'Salvando…' : 'Salvar' }}</button>
        <button class="btn btn-ghost" type="button" @click="form = null">Cancelar</button>
      </div>
    </form>

    <p v-if="!followUps.length" class="ghost">Nenhum lançamento ainda.</p>
    <div v-else class="scroll">
      <table class="table">
        <thead>
          <tr>
            <th scope="col">Data</th>
            <th scope="col" class="num">Peso (kg)</th>
            <th scope="col" class="num">IMC</th>
            <th scope="col">Caneta</th>
            <th v-if="isDoctor" scope="col"><span class="sr">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="followUp in newestFirst" :key="followUp.id">
            <td>{{ formatDate(followUp.date) }}</td>
            <td class="num">{{ formatDecimal(followUp.weightKg, 1) }}</td>
            <td class="num">{{ formatDecimal(followUp.bmi, 1) }}</td>
            <td>{{ penLabel(followUp) }}</td>
            <td v-if="isDoctor">
              <div class="row-actions">
                <button class="btn btn-s btn-ghost" type="button" @click="startEdit(followUp)">Editar</button>
                <button class="btn btn-s btn-ghost" type="button" @click="remove(followUp)">Apagar</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script>
/** Os lançamentos do paciente, o mais recente em cima. A médica lança, edita e apaga; o paciente só lê. */
import { followUps as followUpsApi, patients as patientsApi } from '@/api';
import { byDate, defaultPen } from '@/evolution';
import { followUpPayload, formatDate, formatDecimal, formatDoses, today } from '@/format';
import { fire } from '@/plugins/swal';

export default {
  props: {
    patient: { type: Object, required: true },
    followUps: { type: Array, required: true },
    pens: { type: Array, default: () => [] },
    isDoctor: { type: Boolean, default: false }
  },
  emits: ['changed'],
  data() {
    return { form: null, editing: null, lostPen: '', error: '', sending: false };
  },
  computed: {
    newestFirst() {
      return byDate(this.followUps).reverse();
    },
    dosesOfChosenPen() {
      return this.pens.find((pen) => pen.id === this.form.penId)?.dosesMg || [];
    }
  },
  methods: {
    formatDate,
    formatDecimal,
    formatDoses,
    today,
    penLabel(followUp) {
      if (!followUp.penBrand) return '—';
      return `${followUp.penBrand} ${formatDoses([followUp.penDoseMg])}`;
    },
    startNew() {
      const suggested = defaultPen(this.followUps, this.pens) || { penId: null, doseMg: null };
      this.editing = null;
      this.lostPen = '';
      this.error = '';
      this.form = { date: today(), weightKg: '', ...suggested };
    },
    startEdit(followUp) {
      const brand = (followUp.penBrand || '').toLocaleLowerCase('pt-BR');
      const pen = this.pens.find((candidate) => candidate.brand.toLocaleLowerCase('pt-BR') === brand);
      this.editing = followUp;
      this.lostPen = followUp.penBrand && !pen ? this.penLabel(followUp) : '';
      this.error = '';
      this.form = {
        date: followUp.date, weightKg: formatDecimal(followUp.weightKg, 1),
        penId: pen?.id ?? null, doseMg: pen ? followUp.penDoseMg : null
      };
    },
    async submit() {
      this.error = '';
      const body = followUpPayload(this.form);
      if (body.weightKg === null || body.weightKg < 20 || body.weightKg > 400) {
        this.error = 'O peso vai em kg, entre 20 e 400.';
        return;
      }
      this.sending = true;
      try {
        if (this.editing) await followUpsApi.update(this.editing.id, body);
        else await patientsApi.addFollowUp(this.patient.id, body);
        this.form = null;
        this.$emit('changed');
      } catch (error) {
        this.error = error.message;
      } finally {
        this.sending = false;
      }
    },
    async remove(followUp) {
      const asked = await fire({
        icon: 'warning', showCancelButton: true, confirmButtonText: 'Apagar',
        title: `Apagar o lançamento de ${formatDate(followUp.date)}?`
      });
      if (!asked.isConfirmed) return;
      try {
        await followUpsApi.remove(followUp.id);
        this.$emit('changed');
      } catch (error) {
        fire({ icon: 'error', title: 'Não foi possível apagar', text: error.message });
      }
    }
  }
};
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as *;

.form { margin: $space-3 0 $space-5; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: $space-4; margin-bottom: $space-3; }
.actions, .row-actions { display: flex; gap: $space-2; }
.row-actions { justify-content: flex-end; }
.scroll { overflow-x: auto; margin-top: $space-3; }
.table { width: 100%; border-collapse: collapse; }
.table th { @include font-overline; color: $neutral-700; text-align: left; padding: $space-2 $space-3; }
.table td { padding: $space-2 $space-3; border-top: 1px solid $neutral-300; vertical-align: middle; }
.table .num { text-align: right; font-variant-numeric: tabular-nums; }
@media (max-width: 480px) {
  .table th, .table td { padding-left: $space-1; padding-right: $space-1; }
}
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>
