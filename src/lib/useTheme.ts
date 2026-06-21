import { ref, watch } from 'vue'

export type Theme = 'auto' | 'light' | 'dark'

const STORAGE_KEY = 'ov-theme'

function readStored(): Theme {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'light' || v === 'dark' || v === 'auto') return v
  } catch {
    /* localStorage 접근 불가 시 기본값 */
  }
  return 'auto'
}

// 모듈 싱글톤 — 토글과 앱이 동일한 상태를 공유
const theme = ref<Theme>(readStored())

watch(
  theme,
  (t) => {
    document.documentElement.dataset.theme = t
    try {
      localStorage.setItem(STORAGE_KEY, t)
    } catch {
      /* 저장 실패는 무시 */
    }
  },
  { immediate: true },
)

export function useTheme() {
  const setTheme = (t: Theme) => {
    theme.value = t
  }
  return { theme, setTheme }
}
