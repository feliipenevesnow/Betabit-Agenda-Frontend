import { ref, computed, watch, nextTick } from 'vue'
import useAuth from './useAuth'
import useContacts from './useContacts'
export default function useAgendaLogic() {
    const { user, getUser, logout } = useAuth()
    const { contacts, errors, getContacts, deleteContact: doDeleteContact, getImageUrl } = useContacts()
    const showModal = ref(false)
    const showProfileModal = ref(false)
    const editingContact = ref(null)
    const searchQuery = ref('')
    const viewMode = ref('list')
    const showMobileOptions = ref(false)
    const itemsPerPageOptions = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30]
    const itemsPerPage = ref(12)
    const currentPage = ref(1)
    const showConfirmModal = ref(false)
    const showUndoToast = ref(false)
    const contactPendingDelete = ref({ contact: null, index: -1 })
    const successToastMessage = ref('')
    const showSuccessToast = ref(false)
    const filteredContacts = computed(() => {
        if (!searchQuery.value) {
            return contacts.value
        }
        const lowerQuery = searchQuery.value.toLowerCase()
        return contacts.value.filter(contact =>
            contact.name.toLowerCase().includes(lowerQuery) ||
            contact.email.toLowerCase().includes(lowerQuery) ||
            contact.phone.toLowerCase().includes(lowerQuery)
        )
    })
    const paginatedContacts = computed(() => {
        const start = (currentPage.value - 1) * itemsPerPage.value
        const end = start + itemsPerPage.value
        return filteredContacts.value.slice(start, end)
    })
    const totalPages = computed(() => {
        return Math.ceil(filteredContacts.value.length / itemsPerPage.value)
    })
    watch([searchQuery, itemsPerPage], () => {
        currentPage.value = 1
    })
    const toggleViewMode = () => {
        viewMode.value = viewMode.value === 'grid' ? 'list' : 'grid'
    }
    const goToPage = (page) => {
        if (page >= 1 && page <= totalPages.value) {
            currentPage.value = page
            nextTick(() => {
                const mainContent = document.querySelector('main');
                if (mainContent) {
                    window.scrollTo({ top: mainContent.offsetTop, behavior: 'smooth' });
                }
            });
        }
    }
    const openCreateModal = () => {
        editingContact.value = null
        showModal.value = true
    }
    const openEditModal = (contact) => {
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
    const handleShowSuccessToast = (message) => {
        successToastMessage.value = message;
        showSuccessToast.value = true;
    }
    const closeSuccessToast = () => {
        showSuccessToast.value = false;
        successToastMessage.value = '';
    }
    const requestDeleteContact = (contact) => {
        if (showUndoToast.value) { commitDelete() }
        const index = contacts.value.findIndex(c => c.id === contact.id);
        if (index === -1) return;
        contactPendingDelete.value = { contact, index }
        showConfirmModal.value = true
    }
    const handleConfirmDelete = () => {
        if (!contactPendingDelete.value.contact) return;
        showConfirmModal.value = false
        contacts.value.splice(contactPendingDelete.value.index, 1);
        showUndoToast.value = true;
        if (currentPage.value > totalPages.value && totalPages.value > 0) { currentPage.value = totalPages.value }
    }
    const cancelDelete = () => {
        showConfirmModal.value = false
        contactPendingDelete.value = { contact: null, index: -1 }
    }
    const handleUndoDelete = () => {
        if (!contactPendingDelete.value.contact) return;
        showUndoToast.value = false;
        contacts.value.splice(contactPendingDelete.value.index, 0, contactPendingDelete.value.contact);
        contactPendingDelete.value = { contact: null, index: -1 };
    }
    const commitDelete = () => {
        if (!contactPendingDelete.value.contact) return;
        console.log("Excluindo permanentemente:", contactPendingDelete.value.contact.name)
        doDeleteContact(contactPendingDelete.value.contact.id)
        showUndoToast.value = false
        contactPendingDelete.value = { contact: null, index: -1 }
    }
    return {
        user, errors, contacts,
        showModal, showProfileModal, editingContact,
        showConfirmModal, showUndoToast, contactPendingDelete,
        searchQuery, viewMode, showMobileOptions,
        itemsPerPageOptions, itemsPerPage, currentPage,
        successToastMessage, showSuccessToast,
        filteredContacts, paginatedContacts, totalPages,
        getUser, logout, getContacts, getImageUrl,
        toggleViewMode, goToPage,
        openCreateModal, openEditModal, onModalSaved, onModalClose, onProfileSaved,
        requestDeleteContact, handleConfirmDelete, cancelDelete, handleUndoDelete, commitDelete,
        handleShowSuccessToast, closeSuccessToast
    }
}