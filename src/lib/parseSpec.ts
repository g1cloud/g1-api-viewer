import yaml from 'js-yaml'
import { HTTP_METHODS } from './methodColor'
import type { OpenApiSpec, Operation, PathItem, ParsedSpec, OpEntry } from '../types/openapi'

/** YAML 텍스트를 파싱해 operation 목록·태그·메서드를 추출 (디자인 _parse 이식) */
export function parseSpec(text: string): ParsedSpec {
  const spec = yaml.load(text) as OpenApiSpec
  if (!spec || typeof spec !== 'object') throw new Error('spec 파싱 결과가 비어있습니다.')

  const schemas = (spec.components && spec.components.schemas) || {}
  const ops: OpEntry[] = []
  const present = new Set<string>()

  for (const [p, item] of Object.entries(spec.paths || {})) {
    if (!item || typeof item !== 'object') continue
    const pathItem = item as PathItem
    for (const m of HTTP_METHODS) {
      const op = pathItem[m] as Operation | undefined
      if (op && typeof op === 'object') {
        ops.push({
          path: p,
          method: m,
          op,
          pathItem,
          tag: (op.tags && op.tags[0]) || '',
          summary: op.summary || '',
          operationId: op.operationId || '',
        })
        present.add(m)
      }
    }
  }

  const methodsPresent = HTTP_METHODS.filter((m) => present.has(m))

  // 태그 순서: spec.tags 선언 순 → 그 외 등장 순
  const tagOrder = (spec.tags || []).map((t) => t.name)
  const tagSet = new Set(ops.map((o) => o.tag).filter(Boolean))
  const ordered = tagOrder.filter((t) => tagSet.has(t))
  tagSet.forEach((t) => {
    if (ordered.indexOf(t) < 0) ordered.push(t)
  })

  return {
    spec,
    schemas,
    ops,
    methodsPresent,
    tagsPresent: ordered,
    title: (spec.info && spec.info.title) || 'API',
    version: (spec.info && spec.info.version) || '',
  }
}
