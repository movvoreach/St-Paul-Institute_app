import { defineStore } from 'pinia'

let nextId = 1

/**
 * App-wide notifications (top-right on desktop, top on phones).
 *   const toast = useToastStore()
 *   toast.success('Saved', 'Your profile was updated.')
 *   toast.error('Could not save', message, { action: { label: 'Try again', run: retry } })
 */
export const useToastStore = defineStore('toast', {
  state: () => ({ items: [] }),
  actions: {
    show(type, title, message = '', options = {}) {
      const id = nextId++
      // Errors stay a little longer so they can be read.
      const duration = options.duration ?? (type === 'error' ? 6000 : 4000)
      this.items.push({ id, type, title, message, action: options.action || null, duration })
      if (this.items.length > 4) this.items.shift()
      return id
    },
    success(title, message, options) { return this.show('success', title, message, options) },
    error(title, message, options) { return this.show('error', title, message, options) },
    info(title, message, options) { return this.show('info', title, message, options) },
    warning(title, message, options) { return this.show('warning', title, message, options) },
    dismiss(id) { this.items = this.items.filter(t => t.id !== id) },
  },
})
