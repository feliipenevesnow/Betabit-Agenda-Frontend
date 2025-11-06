<script setup>
import { onMounted, nextTick } from 'vue'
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
    filteredContacts, paginatedContacts, totalPages,
    getUser, logout, getContacts, getImageUrl,
    toggleViewMode, goToPage,
    openCreateModal, openEditModal, onModalSaved, onModalClose, onProfileSaved,
    requestDeleteContact, handleConfirmDelete, cancelDelete, handleUndoDelete, commitDelete,
    handleShowSuccessToast, closeSuccessToast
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
                <div v-else-if="viewMode === 'grid'" class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <div
                        v-for="(contact, index) in paginatedContacts"
                        :key="`grid-${contact.id}`"
                        :class="[
                            'flex flex-col divide-y divide-gray-700 rounded-lg bg-gray-800 text-center shadow-xl ring-1 ring-gray-700 transition-all duration-200 hover:ring-indigo-500',
                            index === 0 ? 'first-contact-card' : ''
                        ]"
                    >
                        <div class="flex flex-1 flex-col p-8">
                            <img
                                class="mx-auto h-32 w-32 flex-shrink-0 rounded-full object-cover ring-2 ring-gray-700"
                                :src="getImageUrl(contact.image_path)"
                                :alt="contact.name"
                            />
                            <h3 class="mt-6 text-xl font-bold text-gray-100">{{ contact.name }}</h3>
                            <dl class="mt-1 flex flex-grow flex-col justify-between">
                                <dd class="text-sm text-gray-400">{{ contact.email }}</dd>
                                <dd class="mt-3 text-lg font-medium text-gray-200">{{ contact.phone }}</dd>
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
                </div>
                <div v-else-if="viewMode === 'list'" class="overflow-hidden bg-gray-800 shadow-xl ring-1 ring-gray-700 sm:rounded-lg">
                    <ul role="list" class="divide-y divide-gray-700">
                        <li
                            v-for="(contact, index) in paginatedContacts"
                            :key="`list-${contact.id}`"
                            :class="[
                                'flex flex-col items-start space-y-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 sm:p-6',
                                index === 0 ? 'first-contact-card' : ''
                            ]"
                        >
                            <div class="flex w-full flex-1 items-center space-x-4">
                                <img class="h-12 w-12 flex-shrink-0 rounded-full object-cover ring-2 ring-gray-700" :src="getImageUrl(contact.image_path)" :alt="contact.name" />
                                <div class="min-w-0 flex-1">
                                    <p class="truncate text-lg font-medium text-gray-100">{{ contact.name }}</p>
                                    <p class="truncate text-sm text-gray-400">{{ contact.email }}</p>
                                </div>
                            </div>
                            <div class="flex w-full items-center justify-between space-x-4 sm:w-auto sm:justify-end">
                                <p class="hidden text-sm text-gray-300 sm:block">{{ contact.phone }}</p>
                                <div class="flex flex-1 justify-end space-x-4 sm:flex-initial">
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
                    </ul>
                </div>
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
                    <span class="font-mono text-gray-400"> +55 (18) 98171-2939 </span> apenas Whatsapp.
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