import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base: './' → 빌드 산출물이 정적 서버나 하위 경로, file:// 에서도 상대경로로 동작
export default defineConfig({
  base: './',
  plugins: [vue()],
})
