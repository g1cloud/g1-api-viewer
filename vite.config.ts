import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

// base: './' → 빌드 산출물이 정적 서버나 하위 경로, file:// 에서도 상대경로로 동작
// viteSingleFile → js/css를 전부 index.html 안에 인라인하여 단일 html로 산출
export default defineConfig({
  base: './',
  plugins: [vue(), viteSingleFile()],
})
