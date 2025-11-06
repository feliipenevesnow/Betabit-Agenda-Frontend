import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import AgendaView from '../views/AgendaView.vue'
import { user, axios } from '../composables/useAuth'
const checkAuth = async (to, from, next) => {
  if (user.value) {
    next()
    return
  }
  try {
    const response = await axios.get('/api/user')
    user.value = response.data
    next()
  } catch (error) {
    next({ name: 'login' })
  }
}
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView
    },
    {
      path: '/agenda',
      name: 'agenda',
      component: AgendaView,
      beforeEnter: checkAuth
    }
  ]
})
export default router