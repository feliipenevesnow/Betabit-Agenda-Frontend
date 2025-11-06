import { ref } from 'vue'
import { axios } from './useAuth'
const contacts = ref([])
const errors = ref({})
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
const buildFormData = (data) => {
  const formData = new FormData()
  formData.append('name', data.name)
  formData.append('email', data.email)
  formData.append('phone', data.phone)
  if (data.image) {
    formData.append('image', data.image)
  }
  return formData
}
export default function useContacts() {
  const getContacts = async () => {
    try {
      errors.value = {}
      const response = await axios.get('/api/contacts')
      contacts.value = response.data
    } catch (error) {
      console.error('Erro ao buscar contatos:', error)
      contacts.value = []
    }
  }
  const createContact = async (data) => {
    errors.value = {}
    try {
      const formData = buildFormData(data)
      await axios.post('/api/contacts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      await getContacts()
    } catch (error) {
      if (error.response && error.response.status === 422) {
        errors.value = error.response.data.errors
      } else {
        errors.value = { general: ['Ocorreu um erro ao criar o contato.'] }
      }
      throw error
    }
  }
  const updateContact = async (id, data) => {
    errors.value = {}
    try {
      const formData = buildFormData(data)
      formData.append('_method', 'PUT')
      await axios.post(`/api/contacts/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      await getContacts()
    } catch (error) {
      if (error.response && error.response.status === 422) {
        errors.value = error.response.data.errors
      } else {
        errors.value = { general: ['Ocorreu um erro ao atualizar o contato.'] }
      }
      throw error
    }
  }
  const deleteContact = async (id) => {
    try {
      errors.value = {}
      await axios.delete(`/api/contacts/${id}`)
    } catch (error) {
      console.error('Erro ao apagar contato na API:', error)
      errors.value = { general: ['Ocorreu um erro ao apagar o contato.'] }
      await getContacts()
    }
  }
  const getImageUrl = (path) => {
    if (!path) {
      return 'https://ui-avatars.com/api/?name=N+A&color=FFFFFF&background=9CA3AF'
    }
    return `${apiBaseUrl}/storage/${path}`
  }
  return {
    contacts,
    errors,
    getContacts,
    createContact,
    updateContact,
    deleteContact,
    getImageUrl
  }
}