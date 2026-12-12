import { defineStore } from 'pinia'

const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback } catch { return fallback } }
const write = (key, value) => { try { localStorage.setItem(key, value) } catch { /* private mode: keep in memory */ } }

// Theme: 'light' | 'dark' | 'system' (follows the device setting).
const systemDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches

export const useUiStore = defineStore('ui', {
  state: () => ({
    theme: read('spi-theme', 'light'),
    sidebarCollapsed: read('spi-sidebar-collapsed', 'false') === 'true',
    focusMode: false, // lesson player: hide app sidebar + header
  }),
  getters: {
    isDark: state => state.theme === 'dark' || (state.theme === 'system' && systemDark()),
  },
  actions: {
    applyTheme() {
      document.documentElement.classList.toggle('dark', this.isDark)
      document.documentElement.classList.toggle('light', !this.isDark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', this.isDark ? '#0f172a' : '#2563eb')
    },
    setTheme(theme) {
      this.theme = theme
      write('spi-theme', theme)
      this.applyTheme()
    },
    toggleTheme() { this.setTheme(this.isDark ? 'light' : 'dark') },
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
      write('spi-sidebar-collapsed', String(this.sidebarCollapsed))
    },
    setFocus(value) { this.focusMode = value },
  },
})
