/**
 * As rotas. Cada entidade é uma página só, com a leitura e o formulário dentro; `meta.mode` diz qual
 * dos dois mostrar, e `meta.public` quais dispensam sessão.
 */
import { createRouter, createWebHistory } from 'vue-router';

import CustomerPage from './pages/CustomerPage.vue';
import CustomersPage from './pages/CustomersPage.vue';
import LoginPage from './pages/LoginPage.vue';
import UnitPage from './pages/UnitPage.vue';
import { useSessionStore } from './stores/session';

const routes = [
  { path: '/', redirect: { name: 'customers' } },
  { path: '/login', name: 'login', component: LoginPage, meta: { title: 'Entrar', public: true } },
  { path: '/customers', name: 'customers', component: CustomersPage, meta: { title: 'Clientes' } },
  {
    path: '/customers/new', name: 'customer-new', component: CustomerPage,
    meta: { title: 'Novo cliente', mode: 'create' }
  },
  {
    path: '/customers/:customerId(\\d+)', name: 'customer-detail', component: CustomerPage,
    meta: { title: 'Cliente', mode: 'read' }
  },
  {
    path: '/customers/:customerId(\\d+)/edit', name: 'customer-edit', component: CustomerPage,
    meta: { title: 'Editar cliente', mode: 'edit' }
  },
  {
    path: '/customers/:customerId(\\d+)/units/new', name: 'unit-new', component: UnitPage,
    meta: { title: 'Nova unidade', mode: 'create' }
  },
  {
    path: '/units/:unitId(\\d+)/edit', name: 'unit-edit', component: UnitPage,
    meta: { title: 'Editar unidade', mode: 'edit' }
  },
  { path: '/:pathMatch(.*)*', redirect: { name: 'customers' } }
];

export const router = createRouter({
  history: createWebHistory(),
  routes
});

// Sem sessão, toda rota que não é pública vai para o login.
// API fora do ar (não é 401) deixa passar: a tela mostra o erro.
router.beforeEach(async (route) => {
  if (route.meta.public) return true;
  const session = useSessionStore();
  if (!session.me) await session.load();
  if (session.error?.status === 401) return { name: 'login' };
  return true;
});

router.afterEach((route) => {
  document.title = route.meta.title ? `${route.meta.title} · Celeno` : 'Celeno';
});
