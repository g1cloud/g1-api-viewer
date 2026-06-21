import yaml from 'js-yaml'
import type { Operation } from '../types/openapi'

export interface Token {
  text: string
  color?: string
  bold?: boolean
}
export type Line = Token[]

/** 단일 operation 을 YAML 문자열로 dump (디자인 buildYamlEl 이식) */
export function dumpOp(path: string, method: string, op: Operation): string {
  try {
    return yaml.dump({ [path]: { [method]: op } }, { lineWidth: 100, noRefs: true, sortKeys: false })
  } catch (e) {
    return String(e)
  }
}

// 값 토큰 색상 (디자인 valSpan 이식)
function valSpan(v: string): Token {
  const t = v.trim()
  let color = 'var(--ov-success)'
  if (t.indexOf('#/') >= 0) color = 'var(--ov-purple)'
  else if (/^-?\d+(\.\d+)?$/.test(t)) color = 'var(--ov-amber)'
  else if (/^(true|false|null)$/.test(t)) color = 'var(--ov-accent)'
  else if (t === '{}' || t === '[]') color = 'var(--ov-fg-subtle)'
  return { text: v, color }
}

const GREY = 'var(--ov-fg-muted)'
const KEY = 'var(--ov-syn-key)'

/** YAML 텍스트를 줄별 토큰 배열로 변환 (디자인 highlightLine 이식) */
export function highlightYaml(text: string): Line[] {
  return text.split('\n').map((ln): Line => {
    if (ln === '') return [{ text: ' ' }]

    const m = ln.match(/^(\s*)(- )?([^:]+):(\s?)(.*)$/)
    if (m && m[3].indexOf('#') !== 0) {
      const [, indent, dash, key, , val] = m
      const parts: Line = []
      if (indent) parts.push({ text: indent })
      if (dash) parts.push({ text: '- ', color: GREY })
      parts.push({ text: key, color: KEY, bold: true })
      parts.push({ text: ':', color: GREY })
      if (val !== '') {
        parts.push({ text: ' ' })
        parts.push(valSpan(val))
      }
      return parts
    }

    const am = ln.match(/^(\s*)(- )(.*)$/)
    if (am) {
      return [{ text: am[1] }, { text: '- ', color: GREY }, valSpan(am[3])]
    }

    return [{ text: ln }]
  })
}
