import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
import './lib/useTheme' // 저장된 테마를 첫 렌더 전에 data-theme 으로 반영

createApp(App).mount('#app')
