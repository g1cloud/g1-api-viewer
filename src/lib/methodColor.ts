// 메서드별 색상 (디자인 원본 colorMethods 로직)
const COLORS: Record<string, string> = {
  get: 'var(--ov-accent)',
  post: 'var(--ov-success)',
  put: 'var(--ov-amber)',
  patch: 'var(--ov-purple)',
  delete: 'var(--ov-danger)',
  head: 'var(--ov-gray)',
  options: 'var(--ov-gray)',
}

// colorMethods=true 기본값 고정
export function methodColor(m: string): string {
  return COLORS[m] || 'var(--ov-fg-muted)'
}

export const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options']
