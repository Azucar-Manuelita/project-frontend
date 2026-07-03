import { createRouter, createWebHistory } from 'vue-router'
import loginview from '../views/loginview.vue'
import registerview from '../views/registerview.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: loginview,
    },
    {
      path: '/register',
      name: 'register',
      component: registerview,
    }
  ],
})

export default router
