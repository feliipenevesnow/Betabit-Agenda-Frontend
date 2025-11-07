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
  formData.append('is_favorite', data.is_favorite ? '1' : '0')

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

  // 🔹 FAVORITAR SEM REORDENAR LISTA (mantém posição)
  const toggleFavoriteContact = async (id) => {
    try {
      errors.value = {}
      const response = await axios.post(`/api/contacts/${id}/toggle-favorite`)
      const contact = contacts.value.find(c => c.id === id)
      if (contact) {
        contact.is_favorite = response.data.is_favorite
      }
    } catch (error) {
      console.error('Erro ao favoritar contato:', error)
      errors.value = { general: ['Ocorreu um erro ao favoritar o contato.'] }
      throw error
    }
  }

  const saveContactOrder = async (orderedIds) => {
    try {
      errors.value = {}
      await axios.post('/api/contacts/update-order', {
        contact_ids: orderedIds
      })
    } catch (error) {
      console.error('Erro ao salvar ordem:', error)
      errors.value = { general: ['Ocorreu um erro ao salvar a ordem dos contatos.'] }
      await getContacts()
    }
  }

  const cleanPhoneNumber = (phone) => {
    if (!phone) return ''
    return phone.replace(/\D/g, '')
  }

  return {
    contacts,
    errors,
    getContacts,
    createContact,
    updateContact,
    deleteContact,
    getImageUrl,
    toggleFavoriteContact,
    saveContactOrder,
    cleanPhoneNumber
  }
}
