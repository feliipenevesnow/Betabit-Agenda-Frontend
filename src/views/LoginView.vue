<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import axios from 'axios'

const email = ref('')
const password = ref('')
const errorMessage = ref(null)
const isLoading = ref(false)
const router = useRouter()

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

axios.defaults.withCredentials = true
axios.defaults.baseURL = apiBaseUrl
axios.defaults.xsrfCookieName = 'XSRF-TOKEN'
axios.defaults.xsrfHeaderName = 'X-XSRF-TOKEN'
axios.defaults.withXSRFToken = true

function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
}

axios.interceptors.request.use(config => {
  console.log('🚀 [Axios Request]', config.method?.toUpperCase(), config.url)
  if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
    const csrfToken = getCookie('XSRF-TOKEN')
    console.log('Intercepted CSRF Token:', csrfToken)
    if (csrfToken) {
      config.headers['X-XSRF-TOKEN'] = csrfToken
    }
  }
  return config
})

const handleLogin = async () => {
  if (isLoading.value) return
  isLoading.value = true
  errorMessage.value = null

  try {
    console.log('==============================')
    console.log('🟢 Iniciando login...')
    console.log('apiBaseUrl:', apiBaseUrl)

    console.log('🔄 Obtendo CSRF token...')
    await axios.get('/sanctum/csrf-cookie', {
      withCredentials: true
    })
    console.log('✅ CSRF cookie recebido')

    await new Promise(resolve => setTimeout(resolve, 100))

    console.log('🔄 Enviando dados de login...')
    await axios.post('/login', {
      email: email.value,
      password: password.value,
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })

    console.log('✅ Login OK')
    await router.push('/agenda')
  } catch (error) {
    const res = error.response
    console.error('❌ Erro no login:', res?.status, res?.data)
    if (res?.status === 422 || res?.status === 401) {
      errorMessage.value = 'Email ou senha inválidos. Tente novamente.'
    } else if (res?.status === 419) {
      errorMessage.value = 'Sessão expirada. Atualize a página e tente novamente.'
      window.location.reload()
    } else {
      errorMessage.value = 'Erro ao fazer login. Tente novamente.'
    }
  } finally {
    isLoading.value = false
    console.log('==============================')
  }
}
</script>

<template>
  <div 
    class="min-h-screen bg-gray-900 flex flex-col"
    style="
      background-image: radial-gradient(
        circle at 1px 1px,
        rgba(255, 255, 255, 0.1) 1px,
        transparent 0
      );
      background-size: 20px 20px;
    "
  >
    <div class="flex flex-1 items-center justify-center px-4 py-8">
      <div class="w-full max-w-md">
        <div class="rounded-lg bg-gray-800 p-8 shadow-xl ring-1 ring-gray-700">
          <h2 class="text-center text-3xl font-bold tracking-tight text-indigo-400">
            Agenda Betabit
          </h2>
          <p class="mt-2 text-center text-sm text-gray-400">
            Faça login para aceder aos seus contactos
          </p>
          <form class="mt-8 space-y-6" @submit.prevent="handleLogin">
            <div v-if="errorMessage" class="rounded-md bg-red-900/50 p-4 ring-1 ring-inset ring-red-500">
              <p class="text-sm font-medium text-red-400">{{ errorMessage }}</p>
            </div>
            <div>
              <label for="email" class="sr-only">Email</label>
              <input
                v-model="email"
                id="email"
                name="email"
                type="email"
                autocomplete="email"
                required
                class="relative block w-full appearance-none rounded-md border-0 bg-gray-700 px-3 py-3 text-gray-100 placeholder-gray-400 ring-1 ring-inset ring-gray-600 focus:z-10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm"
                placeholder="Endereço de email"
                :disabled="isLoading"
              />
            </div>
            <div>
              <label for="password" class="sr-only">Senha</label>
              <input
                v-model="password"
                id="password"
                name="password"
                type="password"
                autocomplete="current-password"
                required
                class="relative block w-full appearance-none rounded-md border-0 bg-gray-700 px-3 py-3 text-gray-100 placeholder-gray-400 ring-1 ring-inset ring-gray-600 focus:z-10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm"
                placeholder="Senha"
                :disabled="isLoading"
              />
            </div>
            <div>
              <button
                type="submit"
                :disabled="isLoading"
                class="group relative flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800"
                :class="{ 'cursor-not-allowed opacity-50': isLoading }"
              >
                <span v-if="isLoading">Aguarde...</span>
                <span v-else>Entrar</span>
              </button>
            </div>
            <div class="text-center text-sm">
              <RouterLink to="/register" class="font-medium text-indigo-400 hover:text-indigo-300">
                Ainda não tem conta? Registe-se
              </RouterLink>
            </div>
          </form>
        </div>
      </div>
    </div>
    
    <footer class="bg-gray-800 border-t border-gray-700 py-6">
        <div class="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
            <p>
                Desenvolvido com <span class="text-red-500">❤️</span> por 
                <span class="font-semibold text-indigo-400">Felipe dos Santos Neves</span>.
            </p>
            <p >
                <span class="font-mono text-gray-400"> +55 (18) 98171-2939 </span> apenas Whatsapp.
            </p>
            <p class="mt-1 text-xs">
                Tecnologias:
                <span class="font-mono text-gray-400">Laravel + Breeze</span> (Backend) e
                <span class="font-mono text-gray-400">Vue.js, Tailwind CSS</span> (Frontend).
            </p>
        </div>
    </footer>
  </div>
</template>