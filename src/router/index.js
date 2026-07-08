import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../store/auth_store'
import { usePlanStore } from '../store/plan_store'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import PlanDashboardView from '../views/PlanDashboardView.vue'
import ProfileView from '../views/ProfileView.vue'
import ExerciseDetailView from '../views/ExerciseDetailView.vue'
import OnboardingView from '../views/OnboardingView.vue'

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
    // Panel de administrador (máquinas/ejercicios). Antes vivía en "/" y
    // cualquier usuario autenticado caía acá sin importar su rol; ahora
    // requiresStaff lo restringe explícitamente a is_staff (ver guard abajo).
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: DashboardView,
      meta: { requiresAuth: true, requiresStaff: true },
    },
    // Landing del usuario cliente: su plan activo organizado por sesiones.
    {
      path: '/',
      name: 'plan-dashboard',
      component: PlanDashboardView,
      meta: { requiresAuth: true },
      beforeEnter: async () => {
        const planStore = usePlanStore()
        await planStore.loadCurrentPlan()

        // Onboarding (primera vez): el backend respondió 404 en
        // /api/workouts/current/ porque el usuario no tiene plan activo.
        if (planStore.hasNoActivePlan) {
          return { name: 'onboarding' }
        }

        return true
      },
    },
    {
      path: '/perfil',
      name: 'profile',
      component: ProfileView,
      meta: { requiresAuth: true },
    },
    {
      path: '/sesiones/:planRoutineId',
      name: 'session-detail',
      component: ExerciseDetailView,
      meta: { requiresAuth: true },
      props: true,
    },
    {
      path: '/onboarding',
      name: 'onboarding',
      component: OnboardingView,
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.token) {
    return { name: 'login' }
  }

  if ((to.name === 'login' || to.name === 'register') && authStore.token) {
    return authStore.isStaff ? { name: 'admin-dashboard' } : { name: 'plan-dashboard' }
  }

  // Rutas de administrador: solo is_staff (superusuario) puede entrar.
  if (to.meta.requiresStaff && !authStore.isStaff) {
    return { name: 'plan-dashboard' }
  }

  // Un administrador no tiene dashboard de cliente: cualquier ruta protegida
  // que no sea la de admin lo redirige de vuelta a su panel.
  if (authStore.isStaff && to.meta.requiresAuth && !to.meta.requiresStaff) {
    return { name: 'admin-dashboard' }
  }

  return true
})

export default router
