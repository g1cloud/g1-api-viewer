import type { Schema } from '../types/openapi'

// 스키마 트리 노드 (렌더용)
export interface FieldNode {
  id: string
  name: string
  typeLabel: string
  required: boolean
  description: string
  enumVals: unknown[] | null
  example: unknown
  children: FieldNode[]
  hasChildren: boolean
  isCircular: boolean
}

export interface RootNode {
  arrayNote: string | null
  nodes: FieldNode[]
  leaf: boolean
  leafType?: string
}

/**
 * 디자인 원본의 resolveSchema/buildField/buildProps/buildRoot 로직을 그대로 이식.
 * $ref·allOf·array·additionalProperties·순환참조(seen)·depth>9 컷오프 동일.
 */
export class SchemaBuilder {
  private schemas: Record<string, Schema>

  constructor(schemas: Record<string, Schema>) {
    this.schemas = schemas
  }

  resolveSchema(schema: Schema | undefined): { schema: Schema; name: string | null } {
    if (!schema || typeof schema !== 'object') return { schema: schema || {}, name: null }
    if (schema.$ref) {
      const name = String(schema.$ref).split('/').pop() || null
      const target = name ? this.schemas[name] : undefined
      if (!target) return { schema: { type: 'unknown' }, name }
      return { schema: target, name }
    }
    if (schema.allOf) {
      const merged: Schema = { type: 'object', properties: {}, required: [] }
      for (const part of schema.allOf) {
        const r = this.resolveSchema(part).schema || {}
        Object.assign(merged.properties!, r.properties || {})
        if (r.required) merged.required!.push(...r.required)
        if (r.description && !merged.description) merged.description = r.description
      }
      return { schema: merged, name: null }
    }
    return { schema, name: null }
  }

  buildField(
    name: string,
    raw: Schema | undefined,
    isRequired: boolean,
    depth: number,
    id: string,
    seen: string[],
  ): FieldNode {
    const { schema: s, name: refName } = this.resolveSchema(raw || {})
    const desc = (raw && raw.description) || s.description || ''
    const enumVals = s.enum || (raw && raw.enum) || null
    const example = s.example !== undefined ? s.example : raw ? raw.example : undefined
    let typeLabel: string
    let children: FieldNode[] = []
    let isCircular = false

    if (depth > 9) {
      return {
        id,
        name,
        typeLabel: refName || s.type || 'object',
        required: isRequired,
        description: desc,
        enumVals,
        example,
        children: [],
        hasChildren: false,
        isCircular: false,
      }
    }

    if (s.type === 'array' || s.items) {
      const { schema: item, name: itemName } = this.resolveSchema(s.items || {})
      typeLabel = (itemName || item.type || 'object') + '[]'
      if (itemName && seen.indexOf(itemName) >= 0) {
        isCircular = true
      } else if (item.properties || item.additionalProperties) {
        children = this.buildProps(item, depth + 1, id, seen.concat(itemName ? [itemName] : []))
      }
    } else if (s.properties || s.additionalProperties || s.type === 'object') {
      typeLabel = refName || 'object'
      if (refName && seen.indexOf(refName) >= 0) {
        isCircular = true
      } else {
        children = this.buildProps(s, depth + 1, id, seen.concat(refName ? [refName] : []))
      }
    } else {
      typeLabel = refName || s.type || (enumVals ? 'enum' : 'object')
      if (s.format) typeLabel += ' (' + s.format + ')'
    }

    return {
      id,
      name,
      typeLabel,
      required: isRequired,
      description: desc,
      enumVals: enumVals as unknown[] | null,
      example,
      children,
      hasChildren: children.length > 0,
      isCircular,
    }
  }

  buildProps(s: Schema, depth: number, idp: string, seen: string[]): FieldNode[] {
    const out: FieldNode[] = []
    const req = s.required || []
    if (s.properties) {
      for (const [k, v] of Object.entries(s.properties)) {
        out.push(this.buildField(k, v, req.indexOf(k) >= 0, depth, idp + '/' + k, seen))
      }
    }
    if (s.additionalProperties && typeof s.additionalProperties === 'object') {
      out.push(this.buildField('« key »', s.additionalProperties, false, depth, idp + '/*', seen))
    }
    return out
  }

  buildRoot(schema: Schema | undefined): RootNode | null {
    if (!schema) return null
    const { schema: s, name } = this.resolveSchema(schema)
    if (s.type === 'array' || s.items) {
      const { schema: item, name: itemName } = this.resolveSchema(s.items || {})
      const t = itemName || item.type || 'object'
      const nodes =
        item.properties || item.additionalProperties
          ? this.buildProps(item, 1, 'root', itemName ? [itemName] : [])
          : []
      return { arrayNote: 'array of ' + t, nodes, leaf: nodes.length === 0, leafType: t }
    }
    if (s.properties || s.additionalProperties) {
      return { arrayNote: null, nodes: this.buildProps(s, 1, 'root', name ? [name] : []), leaf: false }
    }
    return { arrayNote: null, nodes: [], leaf: true, leafType: name || s.type || 'object' }
  }
}
