import { defineStore } from 'pinia'

export const useToastStore = defineStore('toast', {
  state: () => ({
    message: '',
    type: 'success', // success | error
    visible: false,
    timeout: null,
  }),

  actions: {
    show(message, type = 'success', duration = 3000) {
      this.message = message
      this.type = type
      this.visible = true

      clearTimeout(this.timeout)

      this.timeout = setTimeout(() => {
        this.visible = false
      }, duration)
    },

    success(message) {
      this.show(message, 'success')
    },

    error(message) {
      this.show(message, 'error')
    },
  },
})