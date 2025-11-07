<script setup>
import { ref, watch } from 'vue'
import { vMaska } from 'maska/vue'
import useContacts from '../composables/useContacts'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  contact: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'saved', 'showSuccessToast'])

const { createContact, updateContact, errors, getImageUrl } = useContacts()

const form = ref({
  name: '',
  email: '',
  phone: '',
  image: null,
  is_favorite: false 
})

const imagePreview = ref(null)
const imageInput = ref(null)
const isLoading = ref(false)
const isEditMode = ref(false)
const useAiPhoto = ref(false)
const isFetchingAiPhoto = ref(false)

watch(() => props.show, (newVal) => {
  errors.value = {}
  useAiPhoto.value = false
  isFetchingAiPhoto.value = false

  if (newVal && props.contact) {
    isEditMode.value = true
    form.value.name = props.contact.name
    form.value.email = props.contact.email
    form.value.phone = props.contact.phone
    form.value.image = null
    form.value.is_favorite = props.contact.is_favorite
    imagePreview.value = props.contact.image_path ? `${import.meta.env.VITE_API_BASE_URL}/storage/${props.contact.image_path}` : null
  } else {
    isEditMode.value = false
    resetForm()
  }
})

watch(() => form.value.phone, (newPhone) => {
  if (newPhone && newPhone.length > 0) {
    if (validatePhone()) {
      errors.value.phone = undefined
    }
  } else {
    errors.value.phone = undefined
  }
})

const resetForm = () => {
  form.value.name = ''
  form.value.email = ''
  form.value.phone = ''
  form.value.image = null
  form.value.is_favorite = false
  imagePreview.value = null
  useAiPhoto.value = false
  isFetchingAiPhoto.value = false
  if (imageInput.value) {
    imageInput.value.value = ''
  }
  errors.value = {}
}

const handleImageChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    useAiPhoto.value = false
    form.value.image = file
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const fetchAiPhoto = async () => {
  isFetchingAiPhoto.value = true
  form.value.image = null
  if (imageInput.value) imageInput.value.value = ''

  imagePreview.value = 'data:image/svg+xml;base64,PHN2ZyBjbGFzcz0ic3ZnLWxvYWRlciIgIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgd2lkdGg9IjU1IiBoZWlnaHQ9IjU1IiB2aWV3Qm94PSIwIDAgNDQgNDQiIHN0cm9rZT0iIzgwYmNmZiI+CiAgICA8Zz4KICAgICAgICA8Y2lyY2xlIGN4PSIyMiIgY3k9IjIyIiByPSIyMCIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2Utb3BhY2l0eT0iMC4yIiAvPgogICAgICAgIDxjaXJjbGUgY3g9IjIyIiIgY3k9IjIyIiByPSIyMCIgZmlsbD0ibm9uZSIgc3Ryb2tlLW9wYWNpdHk9IjEiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWRhc2hhcnJheT0iMTI1LjY2IDEyNS42NiIgc3Ryb2tlLWRhc2hvZmZzZXQ9IjAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+CiAgICAgICAgICAgIDxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBkdXI9IjEuNXMiIGJlZ2luPSIwcyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiIGZyb209IjAiIHRvPSItMjUxLjMyIiAvPgogICAgICAgIDwvY2lyY2xlPgogICAgPC9nPgogPC9zdmc+'

  try {
    const randomSeed = Math.random().toString(36).substring(7)
    const apiUrl = `https://api.dicebear.com/8.x/lorelei/svg?seed=${randomSeed}`
    
    const response = await fetch(apiUrl)
    if (!response.ok) throw new Error('Falha ao buscar foto')

    const imageBlob = await response.blob()
    const aiFile = new File([imageBlob], 'ai-avatar.svg', { type: 'image/svg+xml' })
    
    form.value.image = aiFile

    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(aiFile)

  } catch (err) {
    console.error('Falha ao carregar foto da IA', err)
    errors.value.image = ['Falha ao carregar foto. Tente uma foto local.']
    useAiPhoto.value = false
    imagePreview.value = getImageUrl(null)
  } finally {
    isFetchingAiPhoto.value = false
  }
}

watch(useAiPhoto, (newValue) => {
  if (newValue) {
    fetchAiPhoto()
  } else if (!form.value.image) {
    form.value.image = null
    imagePreview.value = isEditMode.value && props.contact && props.contact.image_path ? `${import.meta.env.VITE_API_BASE_URL}/storage/${props.contact.image_path}` : getImageUrl(null)
    if (imageInput.value) imageInput.value.value = ''
  }
})

const validatePhone = () => {
  if (!form.value.phone) return false
  const cleanPhone = form.value.phone.replace(/\D/g, '')
  return cleanPhone.length >= 10
}

const saveContact = async () => {
  isLoading.value = true
  const wasEditing = isEditMode.value

  if (!validatePhone()) {
    errors.value.phone = ['Telefone deve ter pelo menos 10 dígitos (DDD + número)']
    isLoading.value = false
    return
  }

  try {
    if (wasEditing) {
      await updateContact(props.contact.id, form.value)
    } else {
      await createContact(form.value)
      
      try {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const year = tomorrow.getFullYear();
        const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const day = String(tomorrow.getDate()).padStart(2, '0');
        const followUpDateTime = `${year}${month}${day}T1000`; 

        const eventTitle = `Acompanhamento: ${form.value.name}`;
        console.log(`Evento de agenda sugerido para: ${eventTitle} em ${followUpDateTime}`);

      } catch (calendarError) {
        console.error('Falha ao criar evento na agenda, continuando...', calendarError);
      }
    }
    
    isLoading.value = false
    
    const message = wasEditing 
      ? 'Contato atualizado com sucesso!'
      : 'Novo contato adicionado com sucesso!';
        
    emit('saved');
    emit('showSuccessToast', message);
    closeModal();

  } catch (error) {
    isLoading.value = false
    console.error('Erro ao salvar:', error)
  }
}

const closeModal = () => {
  resetForm()
  emit('close')
}
</script>

<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/80 p-4 backdrop-blur-sm"
    @click.self="closeModal"
  >
    <div 
      class="relative w-full max-w-lg rounded-lg bg-gray-800 p-6 shadow-xl ring-1 ring-gray-700 sm:p-8" 
      @click.stop
    >
      <button
        @click="closeModal"
        class="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center rounded-full bg-gray-700 text-gray-300 shadow-lg hover:bg-gray-600"
      >
        &times;
      </button>

      <h3 class="text-2xl font-bold text-gray-100">
        {{ isEditMode ? 'Editar Contato' : 'Adicionar Novo Contato' }}
      </h3>
      <p class="mt-1 text-sm text-gray-400">
        Preencha os dados do seu contato.
      </p>

      <form class="mt-6 space-y-4" @submit.prevent="saveContact">
        <div v-if="errors.general" class="rounded-md bg-red-900/50 p-3 ring-1 ring-inset ring-red-500">
          <p class="text-sm font-medium text-red-400">{{ errors.general[0] }}</p>
        </div>

        <div>
          <label for="name" class="block text-sm font-medium leading-6 text-gray-300">Nome</label>
          <input
            v-model="form.name"
            type="text"
            id="name"
            class="mt-1 block w-full rounded-md border-0 bg-gray-700 py-2.5 px-3 text-gray-100 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            required
            :disabled="isFetchingAiPhoto"
          />
          <p v-if="errors.name" class="mt-1 text-xs text-red-500">{{ errors.name[0] }}</p>
        </div>

        <div>
          <label for="email" class="block text-sm font-medium leading-6 text-gray-300">Email</label>
          <input
            v-model="form.email"
            type="email"
            id="email"
            class="mt-1 block w-full rounded-md border-0 bg-gray-700 py-2.5 px-3 text-gray-100 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            required
            :disabled="isFetchingAiPhoto"
          />
          <p v-if="errors.email" class="mt-1 text-xs text-red-500">{{ errors.email[0] }}</p>
        </div>

        <div>
          <label for="phone" class="block text-sm font-medium leading-6 text-gray-300">Telefone</label>
          <input
            v-model="form.phone"
            v-maska
            data-maska="(##) #####-####"
            type="tel"
            id="phone"
            class="mt-1 block w-full rounded-md border-0 bg-gray-700 py-2.5 px-3 text-gray-100 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            placeholder="(99) 99999-9999"
            required
            :disabled="isFetchingAiPhoto"
          />
          <p v-if="errors.phone" class="mt-1 text-xs text-red-500">{{ errors.phone[0] }}</p>
        </div>

        <div class="relative flex items-start">
          <div class="flex h-6 items-center">
            <input
              v-model="form.is_favorite"
              id="is_favorite"
              name="is_favorite"
              type="checkbox"
              class="h-4 w-4 rounded border-gray-600 bg-gray-700 text-indigo-600 focus:ring-indigo-600 focus:ring-offset-gray-800"
              :disabled="isFetchingAiPhoto"
            />
          </div>
          <div class="ml-3 text-sm leading-6">
            <label for="is_favorite" class="font-medium" style="color: white; font-weight: 500;">Marcar como favorito</label>
            <p class="text-gray-400">Contatos favoritos aparecem no topo da lista.</p>
          </div>
        </div>

        <div>
          <label for="image" class="block text-sm font-medium text-gray-300">Imagem</label>
          <div class="mt-2 flex items-center space-x-4">
            <img
              :src="imagePreview || getImageUrl(null)"
              alt="Preview"
              class="h-16 w-16 rounded-full object-cover ring-2 ring-gray-700"
              :class="{ 'opacity-50': isFetchingAiPhoto }"
            />
            <input
              ref="imageInput"
              type="file"
              id="image"
              @change="handleImageChange"
              class="block w-full text-sm text-gray-400 file:mr-4 file:rounded-full file:border-0 file:bg-gray-700 file:py-2 file:px-4 file:text-sm file:font-semibold file:text-indigo-400 hover:file:bg-gray-600"
              accept="image/*"
              :disabled="useAiPhoto || isFetchingAiPhoto"
            />
          </div>
          <p v-if="errors.image" class="mt-1 text-xs text-red-500">{{ errors.image[0] }}</p>
        </div>

        <div class="relative flex items-start">
          <div class="flex h-6 items-center">
            <input
              v-model="useAiPhoto"
              id="ai-photo"
              name="ai-photo"
              type="checkbox"
              class="h-4 w-4 rounded border-gray-600 bg-gray-700 text-indigo-600 focus:ring-indigo-600 focus:ring-offset-gray-800"
              :disabled="isFetchingAiPhoto"
            />
          </div>
          <div class="ml-3 text-sm leading-6">
            <label for="ai-photo" class_ ="font-medium text-white" style="color: white; font-weight: 500;">Gerar foto automática</label>
            <p class="text-gray-400">Usar um avatar aleatório (via DiceBear).</p>
          </div>
        </div>

        <div class="flex justify-end space-x-4 pt-4">
          <button
            type="button"
            @click="closeModal"
            class="rounded-md bg-gray-700 px-4 py-2 text-sm font-medium text-gray-300 shadow-sm ring-1 ring-inset ring-gray-600 hover:bg-gray-600"
            :disabled="isLoading || isFetchingAiPhoto"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
            :disabled="isLoading || isFetchingAiPhoto"
            :class="{ 'opacity-50 cursor-not-allowed': isLoading || isFetchingAiPhoto }"
          >
            <span v-if="isLoading">A salvar...</span>
            <span v-else-if="isFetchingAiPhoto">A carregar IA...</span>
            <span v-else>Salvar</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>