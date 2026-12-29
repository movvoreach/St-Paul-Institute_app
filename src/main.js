import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import './style.css'
import App from './App.vue'
import { useUiStore } from './stores/ui'
import { useLangStore } from './stores/lang'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// Apply the saved light/dark theme before the first paint.
const ui = useUiStore(pinia)
ui.applyTheme()
useLangStore(pinia) // sets <html lang> to the saved language
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => ui.applyTheme())

app.mount('#app')
