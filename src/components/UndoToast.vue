<script setup>
import { ref, watch } from 'vue'
import { TransitionRoot } from '@headlessui/vue'
const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['close', 'undo'])
const timer = ref(null)
watch(() => props.show, (newVal) => {
  if (newVal) {
    timer.value = setTimeout(() => {
      emit('close') 
    }, 5000)
  } else {
    if (timer.value) {
      clearTimeout(timer.value)
      timer.value = null
    }
  }
})
const onUndo = () => {
  if (timer.value) {
    clearTimeout(timer.value)
    timer.value = null
  }
  emit('undo')
}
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
            <div class="flex-1">
              <p class="text-sm font-medium text-gray-100">
                Contato excluído.
              </p>
            </div>
            <div class="flex flex-shrink-0 space-x-3">
              <button
                type="button"
                @click="onUndo"
                class="rounded-md bg-transparent text-sm font-medium text-indigo-400 hover:text-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-700"
              >
                Desfazer
              </button>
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
          <div v-if="show" class="h-1 bg-gray-900">
            <div class="h-1 bg-white progress-bar-animation"></div>
          </div>
        </div>
      </TransitionRoot>
    </div>
  </div>
</template>
<style scoped>
@keyframes shrink {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}
.progress-bar-animation {
  animation: shrink 5s linear forwards;
}
</style>