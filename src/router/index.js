import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../store/auth_store'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
    },
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true },
    },
  ],
})

// A diferencia de Example (que todavía no tenía una vista protegida), acá sí
// necesitamos un guard: sin él, cualquiera podría entrar a "/" sin token.
router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.token) {
    return { name: 'login' }
  }

  if ((to.name === 'login' || to.name === 'register') && authStore.token) {
    return { name: 'dashboard' }
  }

  return true
})

export default router
