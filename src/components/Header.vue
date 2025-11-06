<script setup>
import { ref } from 'vue'

defineProps({
    user: {
        type: Object,
        default: () => ({ name: 'Usuário' })
    }
})

const emit = defineEmits(['logout', 'refazer-tour', 'open-profile'])

const isDropdownOpen = ref(false)

const handleLogout = () => {
    isDropdownOpen.value = false
    emit('logout')
}

const handleRefazerTour = () => {
    isDropdownOpen.value = false
    emit('refazer-tour')
}

const handleProfileClick = () => {
    isDropdownOpen.value = false
    emit('open-profile') 
}
</script>

<template>
    <header class="bg-gray-800 shadow-lg border-b border-gray-700">
        <nav class="container mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between">

                <div class="flex items-center">
                    <h1 class="text-xl font-bold text-indigo-400">Agenda Betabit</h1>
                </div>

                <div v-if="user" class="relative">
                    
                    <button
                        id="user-menu-btn"
                        @click="isDropdownOpen = !isDropdownOpen"
                        type="button"
                        class="flex items-center space-x-2 rounded-full bg-gray-700 p-1 pr-3 text-sm text-gray-300 transition-colors hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                        aria-haspopup="true"
                        :aria-expanded="isDropdownOpen"
                    >
                        <span class="flex h-8 w-8 items-center justify-center rounded-full bg-gray-600">
                            <svg class="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                            </svg>
                        </span>
                        <span>{{ user.name }}</span>
                    </button>

                    <transition
                        enter-active-class="transition ease-out duration-100"
                        enter-from-class="transform opacity-0 scale-95"
                        enter-to-class="transform opacity-100 scale-100"
                        leave-active-class="transition ease-in duration-75"
                        leave-from-class="transform opacity-100 scale-100"
                        leave-to-class="transform opacity-0 scale-95"
                    >
                        <div
                            v-if="isDropdownOpen"  class="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-gray-800 py-1 shadow-lg ring-1 ring-gray-700 focus:outline-none"
                            role="menu"
                            aria-orientation="vertical"
                        >
                            <a
                                href="#"
                                @click.prevent="handleProfileClick"
                                class="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                                role="menuitem"
                            >
                                Perfil
                            </a>
                            
                            <button
                                @click="handleRefazerTour"
                                type="button"
                                class="block w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-gray-700"
                                role="menuitem"
                            >
                                Refazer Tour
                            </button>

                            <button
                                @click="handleLogout"
                                type="button"
                                class="block w-full px-4 py-2 text-left text-sm text-red-500 transition-colors hover:bg-gray-700 hover:text-red-400"
                                role="menuitem"
                            >
                                Sair
                            </button>
                        </div>
                    </transition>
                </div>
                
            </div>
        </nav>
    </header>
</template>