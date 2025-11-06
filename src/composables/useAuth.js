import { ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
axios.defaults.withCredentials = true
axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL
axios.defaults.xsrfCookieName = 'XSRF-TOKEN'
axios.defaults.xsrfHeaderName = 'X-XSRF-TOKEN'
axios.defaults.withXSRFToken = true
function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
}
axios.interceptors.request.use(config => {
  if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
    const csrfToken = getCookie('XSRF-TOKEN')
    if (csrfToken) {
      config.headers['X-XSRF-TOKEN'] = decodeURIComponent(csrfToken)
    }
  }
  return config
})
const user = ref(null)
const errors = ref({})
export default function useAuth() {
  const router = useRouter()
  const getUser = async () => {
    try {
      const response = await axios.get('/api/user')
      user.value = response.data
    } catch (error) {
      user.value = null
    }
  }
  const login = async (data) => {
    errors.value = {}
    try {
      await axios.get('/sanctum/csrf-cookie')
      await axios.post('/login', data)
      await getUser()
      router.push({ name: 'agenda' })
    } catch (e) {
      if (e.response && e.response.status === 422) {
        errors.value = e.response.data.errors
      }
    }
  }
  const register = async (data) => {
    errors.value = {}
    try {
      await axios.get('/sanctum/csrf-cookie')
      await axios.post('/register', data)
      await getUser()
      router.push({ name: 'agenda' })
    } catch (e) {
      if (e.response && e.response.status === 422) {
        errors.value = e.response.data.errors
      }
    }
  }
  const logout = async () => {
    try {
      await axios.post('/logout')
      user.value = null
      router.push({ name: 'login' })
    } catch (error) {
      console.error('Erro ao fazer logout:', error)
    }
  }
  const updateProfile = async (data) => {
    errors.value = {}
    try {
      await axios.get('/sanctum/csrf-cookie')
      await axios.put('/user/profile-information', data)
      if (user.value) {
        user.value.name = data.name
        user.value.email = data.email
      }
    } catch (e) {
      if (e.response?.status === 422) {
        errors.value = e.response.data.errors
      } else {
        console.error('Erro ao atualizar perfil:', e)
      }
    }
  }
  const changePassword = async (data) => {
    errors.value = {}
    try {
      await axios.get('/sanctum/csrf-cookie')
      await axios.put('/user/password', data)
    } catch (e) {
      if (e.response?.status === 422) {
        errors.value = e.response.data.errors
      } else {
        console.error('Erro ao atualizar senha:', e)
      }
    }
  }
  return {
    user,
    errors,
    getUser,
    login,
    register,
    logout,
    updateProfile,
    changePassword
  }
}
export { user, errors, axios }