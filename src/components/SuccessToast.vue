<script setup>
import { ref, watch } from 'vue'
import { TransitionRoot } from '@headlessui/vue'
const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  message: { 
    type: String,
    default: 'Operação realizada com sucesso.',
  },
  duration: { 
    type: Number,
    default: 3000, 
  }
})
const emit = defineEmits(['close'])
const timer = ref(null)
watch(() => props.show, (newVal) => {
  if (newVal) {
    if (timer.value) {
      clearTimeout(timer.value)
    }
    timer.value = setTimeout(() => {
      emit('close') 
    }, props.duration)
  } else {
    if (timer.value) {
      clearTimeout(timer.value)
      timer.value = null
    }
  }
})
const onClose = () => {
  if (timer.value) {
    clearTimeout(timer.value)
    timer.value = null
  }
  emit('close')
}
</script>
<template>
  <div
    aria-live="assertive"
    class="pointer-events-none fixed inset-0 z-50 flex items-end px-4 py-6 sm:items-start sm:p-6"
  >
    <div class="flex w-full flex-col items-center space-y-4 sm:items-end">
      <TransitionRoot
        appear
        :show="show"
        as="template"
        enter="transform ease-out duration-300 transition"
        enter-from="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
        enter-to="translate-y-0 opacity-100 sm:translate-x-0"
        leave="transition ease-in duration-100"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div
          class="pointer-events-auto w-full max-w-md overflow-hidden rounded-lg bg-gray-700 shadow-lg ring-1 ring-gray-600"
        >
          <div class="flex items-center p-4">
            <div class="flex flex-shrink-0 items-center">
                <svg class="h-6 w-6 text-green-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            <div class="ml-3 w-0 flex-1">
              <p class="text-sm font-medium text-gray-100">{{ message }}</p>
            </div>
            <div class="ml-4 flex flex-shrink-0">
              <button
                type="button"
                @click="onClose"
                class="rounded-md bg-transparent text-gray-400 hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-700"
              >
                <span class="sr-only">Fechar</span>
                <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </TransitionRoot>
    </div>
  </div>
</template>