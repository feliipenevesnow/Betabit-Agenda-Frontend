<script setup>
import { ref, watch } from 'vue'
import useAuth from '../composables/useAuth'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  user: {
    type: Object,
    default: null
  }
})


const emit = defineEmits(['close', 'saved', 'showSuccessToast'])

const { errors, updateProfile, changePassword, logout } = useAuth()

const activeTab = ref('profile')
const isLoading = ref(false)
const isPasswordLoading = ref(false)
const passwordSuccess = ref(false) 

const profileForm = ref({
  name: '',
  email: ''
})

const passwordForm = ref({
  current_password: '',
  password: '',
  password_confirmation: ''
})

watch(() => props.show, (newVal) => {
  if (newVal && props.user) {
    profileForm.value.name = props.user.name
    profileForm.value.email = props.user.email
    passwordForm.value = { current_password: '', password: '', password_confirmation: '' }
    errors.value = {}
    activeTab.value = 'profile'
    passwordSuccess.value = false
    isLoading.value = false
    isPasswordLoading.value = false
  }
})

const closeModal = () => {
  emit('close')
}

const handleProfileUpdate = async () => {
  isLoading.value = true
  errors.value = {}
  
  await updateProfile(profileForm.value)

  if (!Object.keys(errors.value).length) {

    emit('saved') 

    emit('showSuccessToast', 'Perfil atualizado com sucesso!')
    
    closeModal()
  }
  
  isLoading.value = false
}


const handlePasswordChange = async () => {
  errors.value = {}  
  passwordSuccess.value = false
  let hasClientError = false


  if (!passwordForm.value.current_password) {
    errors.value.current_password = ['A senha atual é obrigatória.']
    hasClientError = true
  }

  if (!passwordForm.value.password) {
    errors.value.password = ['A nova senha é obrigatória.']
    hasClientError = true
  } else if (passwordForm.value.password.length < 8) {
    errors.value.password = ['A nova senha deve ter pelo menos 8 caracteres.']
    hasClientError = true
  } else if (passwordForm.value.password !== passwordForm.value.password_confirmation) {
    errors.value.password_confirmation = ['A confirmação da senha não coincide.']  
    hasClientError = true
  }

  if (hasClientError) {
    return  
  }
      
  isPasswordLoading.value = true
  await changePassword(passwordForm.value) 


  if (!Object.keys(errors.value).length) {  
 
    passwordSuccess.value = true 
    passwordForm.value = { current_password: '', password: '', password_confirmation: '' }
    
    emit('showSuccessToast', 'Senha alterada! Faça login novamente.')
    
    closeModal()
    
    await logout() 

  } else {
 
    passwordSuccess.value = false;
  }
  
  isPasswordLoading.value = false
}
</script>

<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/80 p-4 backdrop-blur-sm"
    @click.self="closeModal"
  >
    <div class="relative w-full max-w-lg rounded-lg bg-gray-800 p-6 shadow-xl ring-1 ring-gray-700 sm:p-8" @click.stop>
      <button
        @click="closeModal"
        class="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center rounded-full bg-gray-700 text-gray-300 shadow-lg hover:bg-gray-600"
        :disabled="isLoading || isPasswordLoading"
      >
        &times;
      </button>

      <h3 class="text-2xl font-bold text-gray-100">
        Meu Perfil
      </h3>

      <div class="mt-4 border-b border-gray-700">
        <nav class="-mb-px flex space-x-6" aria-label="Tabs">
          <button
            @click="activeTab = 'profile'"
            :class="[
              activeTab === 'profile'
                ? 'border-indigo-400 text-indigo-400'
                : 'border-transparent text-gray-500 hover:border-gray-600 hover:text-gray-300',
              'whitespace-nowrap border-b-2 py-3 px-1 text-sm font-medium'
            ]"
          >
            Dados Pessoais
          </button>
          <button
            @click="activeTab = 'password'"
            :class="[
              activeTab === 'password'
                ? 'border-indigo-400 text-indigo-400'
                : 'border-transparent text-gray-500 hover:border-gray-600 hover:text-gray-300',
              'whitespace-nowrap border-b-2 py-3 px-1 text-sm font-medium'
            ]"
          >
            Alterar Senha
          </button>
        </nav>
      </div>

      <form v-if="activeTab === 'profile'" class="mt-6 space-y-4" @submit.prevent="handleProfileUpdate">
        <div>
          <label for="profile_name" class="block text-sm font-medium leading-6 text-gray-300">Nome</label>
          <input
            v-model="profileForm.name"
            type="text"
            id="profile_name"
            class="mt-1 block w-full rounded-md border-0 bg-gray-700 py-2.5 px-3 text-gray-100 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            required
          />
          <p v-if="errors.name" class="mt-1 text-xs text-red-500">{{ errors.name[0] }}</p>
        </div>

        <div>
          <label for="profile_email" class="block text-sm font-medium leading-6 text-gray-300">Email</label>
          <input
            v-model="profileForm.email"
            type="email"
            id="profile_email"
            class="mt-1 block w-full rounded-md border-0 bg-gray-700 py-2.5 px-3 text-gray-100 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            required
          />
          <p v-if="errors.email" class="mt-1 text-xs text-red-500">{{ errors.email[0] }}</p>
        </div>

        <div class="flex justify-end space-x-4 pt-4">
          <button
            type="button"
            @click="closeModal"
            class="rounded-md bg-gray-700 px-4 py-2 text-sm font-medium text-gray-300 shadow-sm ring-1 ring-inset ring-gray-600 hover:bg-gray-600"
            :disabled="isLoading"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
            :disabled="isLoading"
            :class="{ 'opacity-50 cursor-not-allowed': isLoading }"
          >
            <span v-if="isLoading">A guardar...</span>
            <span v-else>Guardar Alterações</span>
          </button>
        </div>
      </form>

      <form v-if="activeTab === 'password'" class="mt-6 space-y-4" @submit.prevent="handlePasswordChange">
        <div v-if="passwordSuccess" class="rounded-md bg-green-900/50 p-4 ring-1 ring-inset ring-green-500">
          <p class="text-sm font-medium text-green-400">Senha alterada com sucesso! Redirecionando para o Login...</p>
        </div>

        <div>
          <label for="current_password" class="block text-sm font-medium leading-6 text-gray-300">Senha Atual</label>
          <input
            v-model="passwordForm.current_password"
            type="password"
            id="current_password"
            class="mt-1 block w-full rounded-md border-0 bg-gray-700 py-2.5 px-3 text-gray-100 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            required
          />
          <p v-if="errors.current_password" class="mt-1 text-xs text-red-500">{{ errors.current_password[0] }}</p>
        </div>

        <div>
          <label for="password" class="block text-sm font-medium leading-6 text-gray-300">Nova Senha</label>
          <input
            v-model="passwordForm.password"
            type="password"
            id="password"
            class="mt-1 block w-full rounded-md border-0 bg-gray-700 py-2.5 px-3 text-gray-100 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            required
          />
          <p v-if="errors.password" class="mt-1 text-xs text-red-500">{{ errors.password[0] }}</p>
        </div>
        
        <div>
          <label for="password_confirmation" class="block text-sm font-medium leading-6 text-gray-300">Confirmar Nova Senha</label>
          <input
            v-model="passwordForm.password_confirmation"
            type="password"
            id="password_confirmation"
            class="mt-1 block w-full rounded-md border-0 bg-gray-700 py-2.5 px-3 text-gray-100 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            required
          />
          <p v-if="errors.password_confirmation" class="mt-1 text-xs text-red-500">{{ errors.password_confirmation[0] }}</p>
        </div>

        <div class="flex justify-end space-x-4 pt-4">
          <button
            type="button"
            @click="closeModal"
            class="rounded-md bg-gray-700 px-4 py-2 text-sm font-medium text-gray-300 shadow-sm ring-1 ring-inset ring-gray-600 hover:bg-gray-600"
            :disabled="isPasswordLoading"
          >
            Fechar
          </button>
          <button
            type="submit"
            class="rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
            :disabled="isPasswordLoading"
            :class="{ 'opacity-50 cursor-not-allowed': isPasswordLoading }"
          >
            <span v-if="isPasswordLoading">A alterar...</span>
            <span v-else>Alterar Senha</span>
          </button>
        </div>
      </form>

    </div>
  </div>
</template>