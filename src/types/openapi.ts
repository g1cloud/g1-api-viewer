// 최소 OpenAPI 3.0 타입 — 뷰어가 참조하는 필드만 정의 (느슨하게)

export interface OpenApiSpec {
  openapi?: string
  info?: { title?: string; version?: string; description?: string }
  tags?: Array<{ name: string; description?: string }>
  paths?: Record<string, PathItem>
  components?: { schemas?: Record<string, Schema> }
}

export interface PathItem {
  parameters?: Parameter[]
  [method: string]: unknown
}

export interface Operation {
  tags?: string[]
  summary?: string
  description?: string
  operationId?: string
  parameters?: Parameter[]
  requestBody?: RequestBody
  responses?: Record<string, Response>
  'x-required-roles'?: string[]
  [k: string]: unknown
}

export interface Parameter {
  name: string
  in: string
  description?: string
  required?: boolean
  schema?: Schema
}

export interface RequestBody {
  required?: boolean
  content?: Record<string, { schema?: Schema }>
}

export interface Response {
  description?: string
  content?: Record<string, { schema?: Schema }>
}

export interface Schema {
  $ref?: string
  type?: string
  format?: string
  description?: string
  enum?: unknown[]
  example?: unknown
  properties?: Record<string, Schema>
  additionalProperties?: boolean | Schema
  items?: Schema
  required?: string[]
  allOf?: Schema[]
  [k: string]: unknown
}

/** 파싱된 단일 operation 항목 */
export interface OpEntry {
  path: string
  method: string
  op: Operation
  pathItem: PathItem
  tag: string
  summary: string
  operationId: string
}

/** parseSpec 결과 */
export interface ParsedSpec {
  spec: OpenApiSpec
  schemas: Record<string, Schema>
  ops: OpEntry[]
  methodsPresent: string[]
  tagsPresent: string[]
  title: string
  version: string
}
