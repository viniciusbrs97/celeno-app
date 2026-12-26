/**
 * As rotas. Cada entidade é uma página só, com a leitura e o formulário dentro; `meta.mode` diz qual
 * dos dois mostrar, `meta.public` quais dispensam sessão, `meta.doctor` quais são só da médica e `meta.admin` quais
 * são só do admin.
 */
import { createRouter, createWebHistory } from 'vue-router';

import AccessesPage from './pages/AccessesPage.vue';
import DiseasesPage from './pages/DiseasesPage.vue';
import DoctorsPage from './pages/DoctorsPage.vue';
import FeedbackPage from './pages/FeedbackPage.vue';
import FeedbacksPage from './pages/FeedbacksPage.vue';
import InvitePage from './pages/InvitePage.vue';
import LoginPage from './pages/LoginPage.vue';
import MedicationsPage from './pages/MedicationsPage.vue';
import PatientPage from './pages/PatientPage.vue';
import PatientsPage from './pages/PatientsPage.vue';
import ReportPage from './pages/ReportPage.vue';
import ProfilePage from './pages/ProfilePage.vue';
import { homeRoute, useSessionStore } from './stores/session';

const routes = [
  // Nunca é mostrada: o guard leva cada um para o começo dele.
  { path: '/', name: 'home', component: PatientsPage },
  { path: '/login', name: 'login', component: LoginPage, meta: { title: 'Entrar', public: true } },
  {
    path: '/convite/:token', name: 'invite', component: InvitePage,
    meta: { title: 'Convite', public: true, invite: 'patient' }
  },
  {
    path: '/convite-medico/:token', name: 'doctor-invite', component: InvitePage,
    meta: { title: 'Convite', public: true, invite: 'doctor' }
  },
  {
    path: '/pacientes', name: 'patients', component: PatientsPage,
    meta: { title: 'Pacientes', doctor: true }
  },
  {
    path: '/pacientes/novo', name: 'patient-new', component: PatientPage,
    meta: { title: 'Novo paciente', mode: 'create', doctor: true }
  },
  {
    path: '/pacientes/:patientId(\\d+)', name: 'patient-detail', component: PatientPage,
    meta: { title: 'Paciente', mode: 'read' }
  },
  {
    path: '/pacientes/:patientId(\\d+)/editar', name: 'patient-edit', component: PatientPage,
    meta: { title: 'Editar paciente', mode: 'edit', doctor: true }
  },
  {
    path: '/pacientes/:patientId(\\d+)/relatorio', name: 'patient-report', component: ReportPage,
    meta: { title: 'Relatório' }
  },
  {
    path: '/medicacoes', name: 'medications', component: MedicationsPage, meta: { title: 'Medicações', doctor: true }
  },
  { path: '/doencas', name: 'diseases', component: DiseasesPage, meta: { title: 'Doenças', doctor: true } },
  { path: '/acessos', name: 'accesses', component: AccessesPage, meta: { title: 'Acessos', doctor: true } },
  { path: '/medicos', name: 'doctors', component: DoctorsPage, meta: { title: 'Médicos', admin: true } },
  { path: '/feedbacks', name: 'feedbacks', component: FeedbacksPage, meta: { title: 'Feedbacks', admin: true } },
  { path: '/perfil', name: 'profile', component: ProfilePage, meta: { title: 'Meu perfil' } },
  { path: '/feedback', name: 'feedback', component: FeedbackPage, meta: { title: 'Feedback' } },
  { path: '/:pathMatch(.*)*', redirect: { name: 'home' } }
];

export const router = createRouter({
  history: createWebHistory(),
  routes
});

// Sem sessão, toda rota que não é pública vai para o login. O paciente numa rota da médica volta para a página
// dele. O admin só entra nas rotas dele e no perfil; ninguém mais entra nas dele. API fora do ar (não é 401) deixa
// passar: a tela mostra o erro.
router.beforeEach(async (route) => {
  if (route.meta.public) return true;
  const session = useSessionStore();
  if (!session.me) await session.load();
  if (session.error?.status === 401) return { name: 'login' };
  if (!session.me) return true;
  if (route.name === 'home') return homeRoute(session.me);
  const isAdmin = session.me.role === 'admin';
  if (isAdmin && !route.meta.admin && route.name !== 'profile') return homeRoute(session.me);
  if (route.meta.admin && !isAdmin) return homeRoute(session.me);
  if (route.meta.doctor && session.me.role !== 'doctor') return homeRoute(session.me);
  return true;
});

router.afterEach((route) => {
  document.title = route.meta.title ? `${route.meta.title} · Celeno` : 'Celeno';
});
