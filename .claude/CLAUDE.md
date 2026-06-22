# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

OpenAPI 3.0 스펙(YAML)을 브라우저에서 탐색하는 **서버 없는 정적 뷰어**. Vue 3 + TypeScript + Vite로 빌드되며 산출물(`dist/`)은 백엔드 없이 html/js/css만으로 동작한다. 응답은 항상 한국어로 한다.

## 명령어

```bash
pnpm install
pnpm dev        # 개발 서버 (http://localhost:5173)
pnpm build      # vue-tsc --noEmit 타입체크 후 vite build → dist/
pnpm preview    # 빌드 산출물 미리보기
pnpm typecheck  # vue-tsc --noEmit (타입체크만)
```

- Node 24 (`.nvmrc`), pnpm 사용.
- 테스트 프레임워크는 없음. 변경 검증은 `pnpm typecheck` + dev 서버 수동 확인(`?spec=/sample.yaml`)으로 한다.
- 로컬에서 띄울 때 스펙 지정: `http://localhost:5173/?spec=/sample.yaml` (public/sample.yaml 제공).

## 가장 중요한 맥락: 디자인이 진실의 원천

이 앱 전체는 claude.ai/design 프로젝트("OpenAPI 3.0 뷰어 설계")의 단일 디자인 문서 **`OpenAPI Viewer.dc.html`**를 Vue로 충실히 이식한 것이다. `src/lib/*`와 컴포넌트 곳곳의 주석 "디자인 ○○ 이식"이 그 대응 관계를 표시한다(예: `schema.ts`의 SchemaBuilder = 디자인의 `resolveSchema/buildField/buildProps/buildRoot`, `yamlDump.ts` = `highlightLine/valSpan`, `parseSpec.ts` = `_parse`).

**동작·레이아웃·색상을 바꿀 때는 dc.html이 기준**이다. 디자인을 다시 가져오거나 동기화할 때는 `claude_design` MCP(DesignSync 도구)로 해당 프로젝트의 `OpenAPI Viewer.dc.html`을 읽어 비교한다. 디자인 원본의 설정 가능한 props는 App.vue에서 상수로 고정되어 있다: `COLOR_METHODS`, `TREE_LINES`, `DENSE`(= density `compact`).

## 아키텍처 (데이터 흐름)

1. **로딩** (`lib/loadSpec.ts`): `?spec=` 쿼리가 있으면 fetch, 없거나 실패하면 SpecLoader에서 파일 선택/드래그&드롭으로 텍스트 확보.
2. **파싱** (`lib/parseSpec.ts`): `yaml.load` → `OpEntry[]`(path×method 단위) + `methodsPresent` + `tagsPresent`(spec.tags 선언 순 우선) + title/version. 타입은 `types/openapi.ts`.
3. **상태/필터** (`App.vue`): 단일 컴포넌트가 모든 ref 상태(필터, 선택, 컬럼 폭)와 필터 computed를 보유하고 자식에 props/emit로 전달. 외부 상태관리 라이브러리 없음.
4. **목록** (`OpTable.vue` + `MultiSelectMenu`/`FilterBar`): 컬럼 드래그 리사이즈, 행 선택.
5. **상세** (`DetailPanel.vue`): `상세`/`원본 YAML` 탭.
   - 스키마 트리: `lib/schema.ts`의 **`SchemaBuilder`**가 `$ref`·`allOf`·배열·`additionalProperties`를 해석하고, `seen` 배열로 순환참조를 감지하며 `depth > 9`에서 컷오프해 `RootNode`/`FieldNode` 트리를 만든다 → `SchemaTree` → `TreeNode`(재귀)로 렌더.
   - YAML 탭: `lib/yamlDump.ts`의 `dumpOp`(operation 단위 js-yaml dump) + `highlightYaml`(줄→토큰 배열) → `YamlView`가 토큰별 색으로 렌더, 복사 지원.
   - Roles는 `op['x-required-roles']` 벤더 확장에서 읽는다.

## 테마 / 색상 규칙 (반드시 준수)

다크모드는 **`--ov-*` CSS 토큰 시스템**(`src/style.css`에 라이트/다크 2벌 정의)으로 구동된다.

- `<html data-theme="light|dark|auto">` 속성으로 토큰 세트가 결정된다. `auto`는 `@media (prefers-color-scheme: dark)`로 OS 설정을 따른다.
- 상태는 `lib/useTheme.ts`(모듈 싱글톤 composable)가 관리: `theme` ref ↔ localStorage `ov-theme` ↔ `data-theme` 속성. 헤더의 `ThemeToggle.vue`(Light/Auto/Dark)가 이를 사용.
- **모든 컴포넌트의 색상은 반드시 `var(--ov-*)`로 참조한다.** 인라인 style·`:style` 바인딩·`<style scoped>`·스크립트 스타일 객체 어디든 색상 리터럴(`#fff`, `#000`, `rgba(0,0,0,…)`, hex)을 하드코딩하면 다크모드가 깨진다. 메서드 색은 `lib/methodColor.ts`, 응답코드/구문강조 색도 토큰을 반환한다.
- 스타일은 거의 전부 **인라인**(디자인 dc.html이 인라인 스타일이라 그대로 이식됨). `<style scoped>`는 hover 등 의사클래스에만 제한적으로 쓴다.
