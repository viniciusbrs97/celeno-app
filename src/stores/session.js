/** Quem está logado. Lido uma vez da API e compartilhado por toda tela. */
import { defineStore } from 'pinia';

import { auth, users } from '@/api';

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
      this.me = await auth.logIn({ email, password });
      this.error = null;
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
