import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/main.css'

const app = createApp(App)

app.use(createPinia())

import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
await auth.fetchUser()

app.use(router)

app.mount('#app')
