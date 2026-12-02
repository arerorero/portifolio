import { createRouter, createWebHistory } from 'vue-router'
import { api } from './api'
import HomeView from './views/HomeView.vue'

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, _from, saved) => saved ?? (to.hash ? { el: to.hash, behavior: 'smooth' } : { top: 0 }),
  routes: [
    { path: '/', name: 'home', component: HomeView },

    // Painel (seção 2). Vem antes de /:slug, e "pippo" é slug reservado.
    { path: '/pippo/login', name: 'login', component: () => import('./views/admin/LoginView.vue') },
    {
      path: '/pippo',
      component: () => import('./views/admin/AdminLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'admin', component: () => import('./views/admin/ProjectListView.vue') },
        { path: 'novo', name: 'admin-new', component: () => import('./views/admin/ProjectFormView.vue') },
        {
          path: 'projetos/:id',
          name: 'admin-edit',
          component: () => import('./views/admin/ProjectFormView.vue'),
          props: (route) => ({ id: Number(route.params.id) }),
        },
        { path: ':rest(.*)*', redirect: { name: 'admin' } },
      ],
    },

    { path: '/:slug', name: 'project', component: () => import('./views/ProjectView.vue'), props: true },
    { path: '/:rest(.*)*', name: 'not-found', component: () => import('./views/NotFoundView.vue') },
  ],
})

// Volta o título padrão a cada navegação; a página de projeto troca depois de carregar.
const defaultTitle = document.title
router.afterEach(() => {
  document.title = defaultTitle
})

// RF-11: sem login, qualquer rota do painel vai para a tela de login.
router.beforeEach(async (to) => {
  if (!to.matched.some((r) => r.meta.requiresAuth)) return true
  try {
    await api.me()
    return true
  } catch {
    return { name: 'login', query: { voltar: to.fullPath } }
  }
})
