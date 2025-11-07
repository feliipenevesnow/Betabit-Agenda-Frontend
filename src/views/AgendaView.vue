<script setup>
import { onMounted, nextTick } from 'vue'
import draggable from 'vuedraggable'
import useAgendaLogic from '../composables/useAgendaLogic'
import useAgendaTour from '../composables/useAgendaTour'
import Header from '../components/Header.vue'
import ContactModal from '../components/ContactModal.vue'
import ProfileModal from '../components/ProfileModal.vue'
import ConfirmModal from '../components/ConfirmModal.vue'
import UndoToast from '../components/UndoToast.vue'
import SuccessToast from '../components/SuccessToast.vue'

const logic = useAgendaLogic()
const {
  user, errors, contacts,
  showModal, showProfileModal, editingContact,
  showConfirmModal, showUndoToast, contactPendingDelete,
  searchQuery, viewMode, showMobileOptions,
  itemsPerPageOptions, itemsPerPage, currentPage,
  successToastMessage, showSuccessToast,
  
  filteredContacts,
  paginatedContacts,
  totalPages,
  sortMode,
  
  getUser, logout, getContacts, getImageUrl,
  toggleViewMode, goToPage,
  openCreateModal, openEditModal, onModalSaved, onModalClose, onProfileSaved,
  requestDeleteContact, handleConfirmDelete, cancelDelete, handleUndoDelete, commitDelete,
  handleShowSuccessToast, closeSuccessToast,
  
  toggleFavoriteContact,
  handleDragEnd,
  cleanPhoneNumber
} = logic

const forceRefazerTour = () => {
  localStorage.removeItem('agenda-tour-visto');
  runIntroTour();
}
const { runIntroTour } = useAgendaTour(contacts, forceRefazerTour)

onMounted(async () => {
  try {
    if (!user.value) {
      await getUser()
    }
    await getContacts()
    nextTick(() => {
      setTimeout(() => {
        runIntroTour()
      }, 100);
    })
  } catch (error) {
    console.error("Erro ao carregar dados para o tour:", error)
  }
})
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
    <Header
      :user="user"
      @logout="logout"
      @refazer-tour="forceRefazerTour"
      @open-profile="showProfileModal = true"
    />
    <main class="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-grow">
      <div class="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div class="flex items-center justify-between w-full sm:w-auto">
          <h2 class="text-2xl font-bold tracking-tight text-gray-100">
            Meus Contatos
          </h2>
          <button
            id="mobile-options-btn"
            @click="showMobileOptions = !showMobileOptions"
            type="button"
            :class="[
              'rounded-full bg-transparent p-1 text-gray-400 transition-all duration-300 hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900 sm:hidden',
              showMobileOptions ? 'rotate-45' : '' 
            ]"
            title="Opções de Visualização e Paginação"
          >
            <svg class="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.318.675.673.843.281.14.56.318.842.5L20.6 8.04c.542.227.74.887.452 1.41l-1.4 2.42c-.225.415-.72.646-1.168.552l-1.464-.316c-.44-.093-.858.077-1.078.46l-.828 1.487c-.224.401-.68.648-1.11.597l-2.593-.376c-.55-.083-1.02.316-1.11.859l-.213 1.281c-.063.374-.318.675-.673.843-.281.14-.56.318-.842.5L3.4 15.96c-.542.227-.74.887-.452 1.41l1.4 2.42c.225.415.72.646 1.168.552l-1.464-.316c-.44-.093-.858.077-1.078.46l.828 1.487c-.224.401-.68.648-1.11.597l-2.593-.376c-.55-.083-1.02.316-1.11.859l-.213 1.281zM12 18a6 6 0 100-12 6 6 0 000 12z" />
            </svg>
          </button>
        </div>
        <button
          id="add-contact-btn"
          @click="openCreateModal"
          type="button"
          class="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900 sm:w-auto"
        >
          Adicionar contato
        </button>
      </div>
      <div class="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:space-x-4">
        <input
          id="search-bar"
          v-model="searchQuery"
          type="text"
          class="block w-full rounded-md border-0 bg-gray-700 py-2.5 px-3 text-gray-100 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6"
          placeholder="Buscar por nome, email ou telefone..."
        />
        <div id="desktop-view-options" class="hidden sm:flex items-center space-x-4">
          <select
            id="sort-select"
            v-model="sortMode"
            class="flex-shrink-0 rounded-md border-0 bg-gray-700 py-2.5 pl-3 pr-10 text-gray-400 shadow-sm ring-1 ring-inset ring-gray-600 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm"
            title="Ordenar contatos"
          >
            <option value="default">Arrasta e Solta</option>
            <option value="name-asc">Nome (A-Z)</option>
            <option value="name-desc">Nome (Z-A)</option>
          </select>
          <select
            id="items-per-page-select"
            v-model="itemsPerPage"
            class="flex-shrink-0 rounded-md border-0 bg-gray-700 py-2.5 pl-3 pr-10 text-gray-400 shadow-sm ring-1 ring-inset ring-gray-600 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm"
            title="Contatos por página"
          >
            <option v-for="option in itemsPerPageOptions" :key="option" :value="option">
              {{ option }} / pág.
            </option>
          </select>
          <button
            id="toggle-view-btn"
            @click="toggleViewMode"
            type="button"
            class="flex-shrink-0 rounded-md bg-gray-700 p-2.5 text-gray-400 shadow-sm ring-1 ring-inset ring-gray-600 hover:bg-gray-600 hover:text-gray-300"
            :aria-label="viewMode === 'grid' ? 'Mudar para lista' : 'Mudar para grid'"
            title="Mudar modo de visualização"
          >
            <span v-if="viewMode === 'grid'">
              <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </span>
            <span v-else>
              <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
              </svg>
            </span>
          </button>
        </div>
      </div>
      <transition
        enter-active-class="transition ease-out duration-300"
        enter-from-class="transform opacity-0 -translate-y-2"
        enter-to-class="transform opacity-100 translate-y-0"
        leave-active-class="transition ease-in duration-200"
        leave-from-class="transform opacity-100 translate-y-0"
        leave-to-class="transform opacity-0 -translate-y-2"
      >
        <div v-show="showMobileOptions" class="mb-6 flex flex-col items-center gap-4 sm:hidden p-4 rounded-lg bg-gray-800 shadow-inner ring-1 ring-gray-700">
          <select
            v-model="sortMode"
            class="flex-shrink-0 rounded-md border-0 bg-gray-700 py-2.5 pl-3 pr-10 text-gray-400 shadow-sm ring-1 ring-inset ring-gray-600 focus:ring-2 focus:ring-inset focus:ring-indigo-500 text-sm leading-6 w-full max-w-sm"
            title="Ordenar contatos"
          >
            <option value="default">Prioridade</option>
            <option value="name-asc">Nome (A-Z)</option>
            <option value="name-desc">Nome (Z-A)</option>
          </select>
          <select
            v-model="itemsPerPage"
            class="flex-shrink-0 rounded-md border-0 bg-gray-700 py-2.5 pl-3 pr-10 text-gray-400 shadow-sm ring-1 ring-inset ring-gray-600 focus:ring-2 focus:ring-inset focus:ring-indigo-500 text-sm leading-6 w-full max-w-sm"
            title="Contatos por página"
          >
            <option v-for="option in itemsPerPageOptions" :key="option" :value="option">
              {{ option }} / pág.
            </option>
          </select>
          <button
            @click="toggleViewMode"
            type="button"
            class="w-full max-w-sm flex justify-center items-center gap-2 rounded-md bg-gray-700 p-2.5 text-gray-400 shadow-sm ring-1 ring-inset ring-gray-600 hover:bg-gray-600 hover:text-gray-300"
            :aria-label="viewMode === 'grid' ? 'Mudar para lista' : 'Mudar para grid'"
            title="Mudar modo de visualização"
          >
            <span class="font-medium text-sm">Modo de Visualização: {{ viewMode === 'grid' ? 'Grid' : 'Lista' }}</span>
            <span v-if="viewMode === 'grid'">
              <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </span>
            <span v-else>
              <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
              </svg>
            </span>
          </button>
        </div>
      </transition>
      
      <div v-if="errors.general" class="mb-4 rounded-md bg-red-900/50 p-4 ring-1 ring-inset ring-red-500">
        <p class="text-sm font-medium text-red-400">{{ errors.general[0] }}</p>
      </div>
      
      <div>
        <div v-if="!filteredContacts.length" class="rounded-lg bg-gray-800 p-12 text-center shadow-xl ring-1 ring-gray-700">
          <p class="text-lg font-medium text-gray-300">
            {{ contacts.length === 0 ? 'Nenhum contato encontrado.' : 'Nenhum contato corresponde à sua busca.' }}
          </p>
          <p v-if="contacts.length === 0" class="mt-1 text-sm text-gray-500">
            Comece por adicionar um novo contato.
          </p>
        </div>
        
        <draggable
          v-else-if="viewMode === 'grid'"
          v-model="paginatedContacts"
          item-key="id"
          @end="handleDragEnd"
          class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          tag="div"
          :disabled="sortMode !== 'default'"
          :class="{'cursor-grab': sortMode === 'default'}"
          ghost-class="ghost-card"
          drag-class="drag-card"
        >
          <template #item="{ element: contact, index }">
            <div
              :class="[
                'flex flex-col divide-y divide-gray-700 rounded-lg bg-gray-800 text-center shadow-xl ring-1 ring-gray-700 transition-all duration-200 hover:ring-indigo-500',
                index === 0 ? 'first-contact-card' : ''
              ]"
            >
              <div class="relative flex flex-1 flex-col p-8">
                <button 
                  @click="toggleFavoriteContact(contact)" 
                  :title="contact.is_favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'" 
                  class="absolute top-4 right-4 p-1 text-gray-500 hover:text-yellow-400 transition-colors z-10"
                  data-tour-id="favorite-btn"
                >
                  <svg v-if="contact.is_favorite" class="h-6 w-6 text-yellow-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.538 1.118l-3.367-2.446a1 1 0 00-1.175 0l-3.367 2.446c-.783.57-1.838-.197-1.538-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.06 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69L9.049 2.927z" />
                  </svg>
                  <svg v-else class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.538 1.118l-3.367-2.446a1 1 0 00-1.175 0l-3.367 2.446c-.783.57-1.838-.197-1.538-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.06 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69L11.049 2.927z" />
                  </svg>
                </button>
                <img
                  class="mx-auto h-32 w-32 flex-shrink-0 rounded-full object-cover ring-2 ring-gray-700"
                  :src="getImageUrl(contact.image_path)"
                  :alt="contact.name"
                />
                <h3 class="mt-6 text-xl font-bold text-gray-100">{{ contact.name }}</h3>
                <dl class="mt-1 flex flex-grow flex-col justify-between">
                  <dd class="text-sm text-gray-400">
                    <a :href="'mailto:' + contact.email" class="hover:text-indigo-400 truncate" :title="`Enviar email para ${contact.email}`">{{ contact.email }}</a>
                  </dd>
                  <dd class="mt-3 text-lg font-medium text-gray-200">
                    <a :href="'tel:' + contact.phone" class="hover:text-indigo-400" :title="`Ligar para ${contact.phone}`">{{ contact.phone }}</a>
                  </dd>
                  <dd class="mt-2">
                    <a  :href="'https://wa.me/' + cleanPhoneNumber(contact.phone)" target="_blank" class="inline-flex items-center gap-1.5 text-sm text-green-400 hover:text-green-300" title="WhatsApp">
                      <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd" clip-rule="evenodd" d="M18.403 5.633A8.919 8.919 0 0012.053 3c-4.948 0-8.976 4.027-8.976 8.974 0 1.567.402 3.13 1.173 4.545l-1.217 4.437 4.54-1.195a8.93 8.93 0 004.428 1.15h.004c4.947 0 8.975-4.027 8.975-8.974 0-2.393-.94-4.63-2.58-6.284zM12.053 19.804c-1.403 0-2.783-.347-4.023-1.004l-.287-.17-3.003.787.803-2.928-.188-.297A7.103 7.103 0 014.87 11.974c0-3.95 3.223-7.174 7.183-7.174 1.913 0 3.713.74 5.074 2.102a7.12 7.12 0 012.103 5.074c-.002 3.95-3.224 7.174-7.177 7.174zm4.293-6.095c-.227-.113-1.347-.665-1.557-.74s-.363-.113-.515.113-.588.74-.72.893-.263.17-.49.056c-.227-.113-.96-.354-1.827-1.127s-1.43-1.284-1.597-1.5c-.167-.217-.018-.33.095-.443.102-.102.227-.262.34-.398.113-.135.15-.227.227-.38.076-.15.038-.282-.018-.397s-.515-1.24-.704-1.7c-.188-.46-.376-.397-.515-.404s-.263-.005-.415-.005c-.15 0-.397.056-.6.338s-.787.765-.787 1.863c0 1.098.805 2.158.918 2.313.113.155 1.58 2.422 3.82 3.39.53.227.94.363 1.26.46.58.17 1.11.15 1.52.09.46-.07.1.347-.665.113-.227-.056z" />
                      </svg>
                      WhatsApp
                    </a>
                  </dd>
                </dl>
              </div>
              <div>
                <div class="-mt-px flex divide-x divide-gray-700">
                  <div class="flex w-0 flex-1">
                    <button
                      @click="openEditModal(contact)"
                      title="Editar"
                      class="relative -mr-px inline-flex w-0 flex-1 items-center justify-center gap-x-3 rounded-bl-lg border border-transparent py-4 text-sm font-semibold text-indigo-400 hover:bg-gray-700"
                    >
                      <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                      </svg>
                      <span class="sr-only">Editar</span>
                    </button>
                  </div>
                  <div class="-ml-px flex w-0 flex-1">
                    <button
                      @click="requestDeleteContact(contact)"
                      title="Apagar"
                      class="relative inline-flex w-0 flex-1 items-center justify-center gap-x-3 rounded-br-lg border border-transparent py-4 text-sm font-semibold text-red-500 hover:bg-gray-700"
                    >
                      <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.54 0c-.342.052-.682.107-1.022.166m11.518 0l-2.176-2.176a2.25 2.25 0 00-2.652 0L5.79 5.79m14.456 0L13.5 2.25a2.25 2.25 0 00-2.652 0L5.79 5.79m14.456 0L13.5 2.25" />
                      </svg>
                      <span class="sr-only">Apagar</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </draggable>

        <draggable
          v-else-if="viewMode === 'list'"
          v-model="paginatedContacts"
          item-key="id"
          @end="handleDragEnd"
          tag="ul"
          class="divide-y divide-gray-700 overflow-hidden bg-gray-800 shadow-xl ring-1 ring-gray-700 sm:rounded-lg"
          :disabled="sortMode !== 'default'"
          :class="{'cursor-grab': sortMode === 'default'}"
          ghost-class="ghost-card"
          drag-class="drag-card"
        >
          <template #item="{ element: contact, index }">
            <li
              :class="[
                'flex flex-col items-start space-y-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 sm:p-6',
                index === 0 ? 'first-contact-card' : ''
              ]"
            >
              <div class="flex w-full flex-1 items-center space-x-4">
                <img class="h-12 w-12 flex-shrink-0 rounded-full object-cover ring-2 ring-gray-700" :src="getImageUrl(contact.image_path)" :alt="contact.name" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-lg font-medium text-gray-100">{{ contact.name }}</p>
                  <p class="truncate text-sm text-gray-400">
                    <a :href="'mailto:' + contact.email" class="hover:text-indigo-400" :title="`Enviar email para ${contact.email}`">{{ contact.email }}</a>
                  </p>
                </div>
              </div>
              <div class="flex w-full items-center justify-between space-x-4 sm:w-auto sm:justify-end">
                <p class="hidden text-sm text-gray-300 sm:block">
                  <a :href="'tel:' + contact.phone" class="hover:text-indigo-400" :title="`Ligar para ${contact.phone}`">{{ contact.phone }}</a>
                </p>
                <div class="flex flex-1 items-center justify-end space-x-4 sm:flex-initial">
                  <a :href="'https://wa.me/' + cleanPhoneNumber(contact.phone)" target="_blank" class="font-medium text-green-400 hover:text-green-300" title="WhatsApp">
                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M18.403 5.633A8.919 8.919 0 0012.053 3c-4.948 0-8.976 4.027-8.976 8.974 0 1.567.402 3.13 1.173 4.545l-1.217 4.437 4.54-1.195a8.93 8.93 0 004.428 1.15h.004c4.947 0 8.975-4.027 8.975-8.974 0-2.393-.94-4.63-2.58-6.284zM12.053 19.804c-1.403 0-2.783-.347-4.023-1.004l-.287-.17-3.003.787.803-2.928-.188-.297A7.103 7.103 0 014.87 11.974c0-3.95 3.223-7.174 7.183-7.174 1.913 0 3.713.74 5.074 2.102a7.12 7.12 0 012.103 5.074c-.002 3.95-3.224 7.174-7.177 7.174zm4.293-6.095c-.227-.113-1.347-.665-1.557-.74s-.363-.113-.515.113-.588.74-.72.893-.263.17-.49.056c-.227-.113-.96-.354-1.827-1.127s-1.43-1.284-1.597-1.5c-.167-.217-.018-.33.095-.443.102-.102.227-.262.34-.398.113-.135.15-.227.227-.38.076-.15.038-.282-.018-.397s-.515-1.24-.704-1.7c-.188-.46-.376-.397-.515-.404s-.263-.005-.415-.005c-.15 0-.397.056-.6.338s-.787.765-.787 1.863c0 1.098.805 2.158.918 2.313.113.155 1.58 2.422 3.82 3.39.53.227.94.363 1.26.46.58.17 1.11.15 1.52.09.46-.07.1.347-.665.113-.227-.056z" />
                    </svg>
                  </a>
                  <button 
                    @click="toggleFavoriteContact(contact)" 
                    :title="contact.is_favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'" 
                    class="p-1 text-gray-500 hover:text-yellow-400 transition-colors"
                    data-tour-id="favorite-btn"
                  >
                    <svg v-if="contact.is_favorite" class="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.538 1.118l-3.367-2.446a1 1 0 00-1.175 0l-3.367 2.446c-.783.57-1.838-.197-1.538-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.06 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69L9.049 2.927z" />
                    </svg>
                    <svg v-else class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.538 1.118l-3.367-2.446a1 1 0 00-1.175 0l-3.367 2.446c-.783.57-1.838-.197-1.538-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.06 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69L11.049 2.927z" />
                    </svg>
                  </button>
                  <button @click="openEditModal(contact)" type="button" class="font-medium text-indigo-400 hover:text-indigo-300" title="Editar" >
                    <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                    <span class="sr-only">Editar</span>
                  </button>
                  <button
                    @click="requestDeleteContact(contact)"
                    type="button"
                    class="font-medium text-red-500 hover:text-red-400"
                    title="Apagar"
                  >
                    <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.54 0c-.342.052-.682.107-1.022.166m11.518 0l-2.176-2.176a2.25 2.25 0 00-2.652 0L5.79 5.79m14.456 0L13.5 2.25a2.25 2.25 0 00-2.652 0L5.79 5.79m14.456 0L13.5 2.25" />
                    </svg>
                    <span class="sr-only">Apagar</span>
                  </button>
                </div>
              </div>
            </li>
          </template>
        </draggable>
        
      </div>
      
      <div v-if="filteredContacts.length > itemsPerPage" class="mt-6 flex flex-col sm:flex-row items-center justify-between border-t border-gray-700 bg-gray-900 px-4 py-3 sm:px-6">
        <div class="w-full flex flex-col items-center sm:hidden">
          <nav class="isolate inline-flex -space-x-px rounded-md shadow-sm mb-4" aria-label="Pagination">
            <button
              @click="goToPage(currentPage - 1)"
              :disabled="currentPage === 1"
              class="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-700 hover:bg-gray-700 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span class="sr-only">Anterior</span>
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clip-rule="evenodd" />
              </svg>
            </button>
            <template v-for="page in totalPages" :key="page">
              <button
                v-if="page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)"
                @click="goToPage(page)"
                aria-current="page"
                :class="[
                  'relative z-10 inline-flex items-center px-4 py-2 text-sm font-semibold focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
                  page === currentPage 
                    ? 'bg-indigo-600 text-white focus-visible:outline-indigo-600'
                    : 'text-gray-300 ring-1 ring-inset ring-gray-700 hover:bg-gray-700 focus:outline-offset-0'
                ]"
              >
                {{ page }}
              </button>
              <span v-else-if="page === currentPage - 2 || page === currentPage + 2" class="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-300 ring-1 ring-inset ring-gray-700 focus:outline-offset-0">
                ...
              </span>
            </template>
            <button
              @click="goToPage(currentPage + 1)"
              :disabled="currentPage === totalPages"
              class="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-700 hover:bg-gray-700 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span class="sr-only">Próxima</span>
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
              </svg>
            </button>
          </nav>
          <p class="text-sm text-gray-400 mt-2">
            Mostrando
            <span class="font-medium">{{ (currentPage - 1) * itemsPerPage + 1 }}</span>
            a
            <span class="font-medium">{{ Math.min(currentPage * itemsPerPage, filteredContacts.length) }}</span>
            de
            <span class="font-medium">{{ filteredContacts.length }}</span>
            contatos
            <span v-if="filteredContacts.length < contacts.length" class="text-xs text-gray-500">(filtrados)</span>
          </p>
        </div>
        <div class="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
          <div>
            <p class="text-sm text-gray-400">
              Mostrando
              <span class="font-medium">{{ (currentPage - 1) * itemsPerPage + 1 }}</span>
              a
              <span class="font-medium">{{ Math.min(currentPage * itemsPerPage, filteredContacts.length) }}</span>
              de
              <span class="font-medium">{{ filteredContacts.length }}</span>
              contatos
              <span v-if="filteredContacts.length < contacts.length" class="text-xs text-gray-500">(filtrados)</span>
            </p>
          </div>
          <div>
            <nav class="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
              <button
                @click="goToPage(currentPage - 1)"
                :disabled="currentPage === 1"
                class="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-700 hover:bg-gray-700 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span class="sr-only">Anterior</span>
                <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clip-rule="evenodd" />
                </svg>
              </button>
              <template v-for="page in totalPages" :key="page">
                <button
                  v-if="page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)"
                  @click="goToPage(page)"
                  aria-current="page"
                  :class="[
                    'relative z-10 inline-flex items-center px-4 py-2 text-sm font-semibold focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
                    page === currentPage 
                      ? 'bg-indigo-600 text-white focus-visible:outline-indigo-600'
                      : 'text-gray-300 ring-1 ring-inset ring-gray-700 hover:bg-gray-700 focus:outline-offset-0'
                  ]"
                >
                  {{ page }}
                </button>
                <span v-else-if="page === currentPage - 2 || page === currentPage + 2" class="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-300 ring-1 ring-inset ring-gray-700 focus:outline-offset-0">
                  ...
                </span>
              </template>
              <button
                @click="goToPage(currentPage + 1)"
                :disabled="currentPage === totalPages"
                class="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-700 hover:bg-gray-700 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span class="sr-only">Próxima</span>
                <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
                </svg>
              </button>
            </nav>
          </div>
        </div>
      </div>
    </main>
    <footer class="bg-gray-800 border-t border-gray-700 mt-8 py-6">
      <div class="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
        <p>
          Desenvolvido com <span class="text-red-500">❤️</span> por 
          <span class="font-semibold text-indigo-400">Felipe dos Santos Neves</span>.
        </p>
        <p >
          <span class="font-mono text-gray-400" > +55 (18) 98171-2939 </span> apenas Whatsapp.
        </p>
        <p class="mt-1 text-xs">
          Tecnologias:
          <span class="font-mono text-gray-400">Laravel + Breeze</span> (Backend) e
          <span class="font-mono text-gray-400">Vue.js, Tailwind CSS</span> (Frontend).
        </p>
      </div>
    </footer>
    <ContactModal
      :show="showModal"
      :contact="editingContact"
      @close="onModalClose"
      @saved="onModalSaved"
      @showSuccessToast="handleShowSuccessToast" 
    />
    <ProfileModal
      :show="showProfileModal"
      :user="user"
      @close="showProfileModal = false"
      @saved="onProfileSaved"
      @showSuccessToast="handleShowSuccessToast" 
    />
    <ConfirmModal
      :show="showConfirmModal"
      title="Excluir Contato"
      :message="`Tem certeza que deseja excluir '${contactPendingDelete.contact?.name}'? Esta ação pode ser desfeita por 5 segundos.`"
      @close="cancelDelete"
      @confirm="handleConfirmDelete"
    />
    <UndoToast
      :show="showUndoToast"
      @close="commitDelete"
      @undo="handleUndoDelete"
    />
    <SuccessToast 
      :show="showSuccessToast"
      :message="successToastMessage"
      @close="closeSuccessToast"
    />
  </div>
</template>

