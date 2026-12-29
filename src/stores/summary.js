import { tr } from '@/utils/tr'
import { defineStore } from 'pinia'
import { getLearningSummary } from '@/services/learning'
import { apiMessage } from '@/utils/errors'

// Shared by the dashboard and the header bell (deadlines), loaded once and refreshed on demand.
export const useSummaryStore = defineStore('summary', {
  state: () => ({ data: null, isLoading: false, error: '', loadedAt: 0 }),
  getters: {
    upcoming: state => state.data?.upcoming || [],
    overdueCount: state => (state.data?.upcoming || []).filter(item => item.overdue).length,
  },
  actions: {
    async load({ force = false } = {}) {
      if (this.isLoading) return
      if (!force && this.data && Date.now() - this.loadedAt < 60_000) return
      this.isLoading = true
      this.error = ''
      try {
        this.data = (await getLearningSummary()).data.data
        this.loadedAt = Date.now()
      } catch (error) {
        this.error = apiMessage(error, tr('Unable to load your learning summary.', 'មិនអាចផ្ទុកសង្ខេបការសិក្សាបានទេ។'))
      } finally {
        this.isLoading = false
      }
    },
    reset() { this.data = null; this.loadedAt = 0 },
  },
})
