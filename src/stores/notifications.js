import { defineStore } from 'pinia'
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '@/services/notifications'

// The bell: forum replies, best-answer, calendar reminders. Refreshed every minute while the portal is open.
export const useNotificationStore = defineStore('notifications', {
  state: () => ({ items: [], unread: 0, isLoading: false, loadedAt: 0, timer: null }),
  actions: {
    async load({ force = false } = {}) {
      if (this.isLoading) return
      if (!force && Date.now() - this.loadedAt < 30_000) return
      this.isLoading = true
      try {
        const { data } = await getNotifications({ per_page: 10 })
        this.items = data.data || []
        this.unread = data.unread_count || 0
        this.loadedAt = Date.now()
      } catch {
        // keep the last list; the bell just shows what it had
      } finally {
        this.isLoading = false
      }
    },
    async markRead(item) {
      if (item.read) return
      item.read = true
      this.unread = Math.max(0, this.unread - 1)
      try { this.unread = (await markNotificationRead(item.id)).data.unread_count } catch { /* ignore */ }
    },
    async markAll() {
      this.items.forEach(i => { i.read = true })
      this.unread = 0
      try { await markAllNotificationsRead() } catch { /* ignore */ }
    },
    startPolling() {
      if (this.timer) return
      this.load({ force: true })
      this.timer = setInterval(() => { if (!document.hidden) this.load({ force: true }) }, 60_000)
    },
    stopPolling() { clearInterval(this.timer); this.timer = null },
    reset() { this.stopPolling(); this.items = []; this.unread = 0; this.loadedAt = 0 },
  },
})
