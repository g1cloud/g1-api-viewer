// YAML 텍스트 로딩 — 쿼리 파라미터(fetch) / File(드래그·선택) 두 경로

/** URL 쿼리에서 spec 경로를 읽는다 (?spec=...) */
export function specParam(): string | null {
  const params = new URLSearchParams(window.location.search)
  return params.get('spec')
}

/** 주어진 URL/경로에서 YAML 텍스트를 fetch */
export async function fetchSpecText(url: string): Promise<string> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`)
  return res.text()
}

/** File 객체에서 텍스트를 읽는다 */
export function readFileText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error || new Error('file read failed'))
    reader.readAsText(file)
  })
}
