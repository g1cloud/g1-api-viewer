# G1 OpenAPI Viewer

OpenAPI 3.0 스펙(YAML)을 브라우저에서 탐색하는 **서버 없는 정적 뷰어**입니다.
Vue 3 + TypeScript + Vite로 빌드되며, 산출물은 `html/js/css`만으로 동작합니다.

## 요구 사항

- Node 24 (`.nvmrc`)
- pnpm

## 개발 / 빌드

```bash
pnpm install
pnpm dev        # 개발 서버
pnpm build      # 타입체크(vue-tsc) + 정적 빌드 → dist/
pnpm preview    # 빌드 산출물 미리보기
pnpm typecheck  # 타입체크만
```

## YAML 스펙 지정

두 가지 방법을 지원합니다.

1. **URL 쿼리 파라미터** — `?spec=` 에 YAML 경로/URL을 지정하면 런타임에 fetch 합니다.
   ```
   index.html?spec=./api.yaml
   index.html?spec=https://example.com/openapi.yaml
   ```
   > `file://` 로 직접 열면 브라우저 fetch 제약이 있을 수 있으므로, 정적 서버(예: `pnpm preview`)
   > 또는 임의의 정적 호스팅에 올려 사용하세요.

2. **파일 선택 / 드래그&드롭** — 파라미터가 없거나 fetch가 실패하면 첫 화면에서
   YAML 파일을 직접 선택하거나 드래그해 불러올 수 있습니다.

## 기능

- 필터: Tag(다중선택+검색), Path, Method(다중선택), Summary, OperationId, Reset
- operation 테이블: 컬럼 드래그 리사이즈, 행 선택
- 상세 패널: `상세` / `원본 YAML` 탭
  - Tag/Method/Path/Summary/OperationId/Roles(`x-required-roles`), description
  - Parameters / Request body / Response 스키마를 `$ref`·`allOf`·배열·순환참조까지 해석한 트리로 표시
  - operation 단위 YAML 구문 강조 + 복사
