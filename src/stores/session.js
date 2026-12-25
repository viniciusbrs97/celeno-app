/** Quem está logado. Lido uma vez da API e compartilhado por toda tela. */
import { defineStore } from 'pinia';

import { auth, doctorInvites, invites, users } from '@/api';

export const useSessionStore = defineStore('session', {
  state: () => ({ me: null, error: null, loading: false }),
  actions: {
    async load() {
      this.loading = true;
      this.error = null;
      try {
        this.me = await users.me();
      } catch (error) {
        this.error = error;
      } finally {
        this.loading = false;
      }
    },
    async logIn(email, password) {
      await auth.logIn({ email, password });
      this.me = await users.me();  // o login não traz o patientId
      this.error = null;
    },
    /** O paciente aceita o convite: a API cria (ou troca) o acesso e já devolve a sessão no cookie. */
    async updateProfile(body) {
      this.me = await users.update(body);
    },
    async acceptInvite(token, password) {
      await invites.accept(token, { password, consent: true });
      await this.load();
    },
    /** O médico aceita o convite do admin: a API cria o acesso (ou troca a senha) e já devolve a sessão no cookie. */
    async acceptDoctorInvite(token, password) {
      await doctorInvites.accept(token, { password });
      await this.load();
    },
    async logOut() {
      await auth.logOut();
      this.me = null;
    }
  }
});

/** 'Rafael Lima' → 'RL'. Para os avatares. */
export const initials = (name) => {
  const words = (name || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const first = words[0][0];
  const last = words.length > 1 ? words.at(-1)[0] : '';
  return `${first}${last}`.toUpperCase();
};

/** Onde cada um começa: a médica na lista de pacientes, o paciente na própria página, o admin nos médicos. */
export const homeRoute = (user) => {
  if (user?.role === 'patient') return { name: 'patient-detail', params: { patientId: user.patientId } };
  if (user?.role === 'admin') return { name: 'doctors' };
  return { name: 'patients' };
};
