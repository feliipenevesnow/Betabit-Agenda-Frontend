import { ref, computed, watch, nextTick } from 'vue'
import useAuth from './useAuth'
import useContacts from './useContacts'

export default function useAgendaLogic() {
  const { user, getUser, logout } = useAuth()
  const {
    contacts,
    errors,
    getContacts,
    deleteContact: doDeleteContact,
    getImageUrl,
    toggleFavoriteContact: apiToggleFavorite,
    saveContactOrder: apiSaveOrder,
    cleanPhoneNumber
  } = useContacts()

  const showModal = ref(false)
  const showProfileModal = ref(false)
  const editingContact = ref(null)
  const searchQuery = ref('')
  const viewMode = ref('list')
  const showMobileOptions = ref(false)
  const sortMode = ref('default') // 🥇 modo prioridade (manual)

  const itemsPerPageOptions = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30]
  const itemsPerPage = ref(12)
  const currentPage = ref(1)

  const showConfirmModal = ref(false)
  const showUndoToast = ref(false)
  const contactPendingDelete = ref({ contact: null, index: -1 })

  const successToastMessage = ref('')
  const showSuccessToast = ref(false)

  // 🧠 Filtro e ordenação
  const filteredAndSortedContacts = computed(() => {
    let tempContacts = [...contacts.value]

    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      tempContacts = tempContacts.filter(contact =>
        contact.name?.toLowerCase().includes(q) ||
        contact.email?.toLowerCase().includes(q) ||
        contact.phone?.toLowerCase().includes(q)
      )
    }

    switch (sortMode.value) {
      case 'default': // ordem manual salva
        tempContacts.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        break

      case 'name-asc':
        {
          const fav = tempContacts.filter(c => c.is_favorite).sort((a, b) => a.name.localeCompare(b.name))
          const norm = tempContacts.filter(c => !c.is_favorite).sort((a, b) => a.name.localeCompare(b.name))
          tempContacts = [...fav, ...norm]
        }
        break

      case 'name-desc':
        {
          const fav = tempContacts.filter(c => c.is_favorite).sort((a, b) => b.name.localeCompare(a.name))
          const norm = tempContacts.filter(c => !c.is_favorite).sort((a, b) => b.name.localeCompare(a.name))
          tempContacts = [...fav, ...norm]
        }
        break
    }

    return tempContacts
  })

  const paginatedContacts = computed({
    get() {
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return filteredAndSortedContacts.value.slice(start, end)
    },
    set(newPaginatedList) {
      const start = (currentPage.value - 1) * itemsPerPage.value
      const newOrderMap = new Map(
        newPaginatedList.map((contact, index) => [contact.id, start + index])
      )

      const newContacts = [...contacts.value]

      newContacts.sort((a, b) => {
        const aOrder = newOrderMap.get(a.id)
        const bOrder = newOrderMap.get(b.id)
        if (aOrder !== undefined && bOrder !== undefined) return aOrder - bOrder
        if (aOrder !== undefined) return -1
        if (bOrder !== undefined) return 1
        return (a.sort_order || 0) - (b.sort_order || 0)
      })

      contacts.value = newContacts
    }
  })

  const totalPages = computed(() =>
    Math.ceil(filteredAndSortedContacts.value.length / itemsPerPage.value)
  )

  watch([searchQuery, itemsPerPage, sortMode], ([, , newSort]) => {
    currentPage.value = 1
    if (newSort === 'name-asc' || newSort === 'name-desc') {
      handleShowSuccessToast('Arrastar e soltar desativado.')
    }
  })

  const toggleViewMode = () => {
    viewMode.value = viewMode.value === 'grid' ? 'list' : 'grid'
  }

  const goToPage = page => {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page
      nextTick(() => {
        const mainContent = document.querySelector('main')
        if (mainContent) {
          window.scrollTo({ top: mainContent.offsetTop, behavior: 'smooth' })
        }
      })
    }
  }

  // 🔹 Modais
  const openCreateModal = () => {
    editingContact.value = null
    showModal.value = true
  }

  const openEditModal = contact => {
    editingContact.value = contact
    showModal.value = true
  }

  const onModalSaved = () => {
    showModal.value = false
    editingContact.value = null
    getContacts()
    currentPage.value = 1
  }

  const onModalClose = () => {
    showModal.value = false
    editingContact.value = null
  }

  const onProfileSaved = () => {
    showProfileModal.value = false
    getUser()
  }

  // 🗑️ Exclusão com desfazer
  const requestDeleteContact = contact => {
    if (showUndoToast.value) commitDelete()
    const index = contacts.value.findIndex(c => c.id === contact.id)
    if (index === -1) return
    contactPendingDelete.value = { contact, index }
    showConfirmModal.value = true
  }

  const handleConfirmDelete = () => {
    if (!contactPendingDelete.value.contact) return
    showConfirmModal.value = false
    contacts.value.splice(contactPendingDelete.value.index, 1)
    showUndoToast.value = true
    if (currentPage.value > totalPages.value && totalPages.value > 0) {
      currentPage.value = totalPages.value
    }
  }

  const cancelDelete = () => {
    showConfirmModal.value = false
    contactPendingDelete.value = { contact: null, index: -1 }
  }

  const handleUndoDelete = () => {
    if (!contactPendingDelete.value.contact) return
    showUndoToast.value = false
    contacts.value.splice(
      contactPendingDelete.value.index,
      0,
      contactPendingDelete.value.contact
    )
    contactPendingDelete.value = { contact: null, index: -1 }
  }

  const commitDelete = () => {
    if (!contactPendingDelete.value.contact) return
    doDeleteContact(contactPendingDelete.value.contact.id)
    showUndoToast.value = false
    contactPendingDelete.value = { contact: null, index: -1 }
  }

  // ⭐ Favorito (mantém posição)
  const toggleFavoriteContact = async contact => {
    try {
      const oldStatus = contact.is_favorite
      await apiToggleFavorite(contact.id)
      contact.is_favorite = !oldStatus
      handleShowSuccessToast(
        oldStatus ? 'Favorito removido!' : 'Contato favoritado!'
      )
    } catch (error) {
      console.error('Erro ao atualizar favorito:', error)
      handleShowSuccessToast('Erro ao atualizar favorito.')
    }
  }

  // 🖱️ Drag-and-drop
  const handleDragEnd = async () => {
    if (sortMode.value !== 'default') return

    try {
      const fullOrderedIds = contacts.value.map(c => c.id)
      await apiSaveOrder(fullOrderedIds)
      await getContacts()
      handleShowSuccessToast('Ordem atualizada!')
    } catch (error) {
      console.error('Erro ao reordenar contatos:', error)
      handleShowSuccessToast('Erro ao salvar ordem.')
      await getContacts()
    }
  }

  const handleShowSuccessToast = (message, duration = 3000) => {
    successToastMessage.value = message
    showSuccessToast.value = true
    setTimeout(() => {
      closeSuccessToast()
    }, duration)
  }

  const closeSuccessToast = () => {
    showSuccessToast.value = false
    successToastMessage.value = ''
  }

  return {
    user,
    errors,
    contacts,
    showModal,
    showProfileModal,
    editingContact,
    showConfirmModal,
    showUndoToast,
    contactPendingDelete,
    searchQuery,
    viewMode,
    showMobileOptions,
    itemsPerPageOptions,
    itemsPerPage,
    currentPage,
    successToastMessage,
    showSuccessToast,
    filteredContacts: filteredAndSortedContacts,
    paginatedContacts,
    totalPages,
    sortMode,
    getUser,
    logout,
    getContacts,
    getImageUrl,
    toggleViewMode,
    goToPage,
    openCreateModal,
    openEditModal,
    onModalSaved,
    onModalClose,
    onProfileSaved,
    requestDeleteContact,
    handleConfirmDelete,
    cancelDelete,
    handleUndoDelete,
    commitDelete,
    toggleFavoriteContact,
    handleDragEnd,
    handleShowSuccessToast,
    closeSuccessToast,
    cleanPhoneNumber
  }
}
