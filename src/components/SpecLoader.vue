<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  loading?: boolean
  error?: string | null
}>()

const emit = defineEmits<{ file: [file: File] }>()

const dragOver = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

function onDrop(e: DragEvent) {
  dragOver.value = false
  const f = e.dataTransfer?.files?.[0]
  if (f) emit('file', f)
}

function onPick(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) emit('file', f)
}
</script>

<template>
  <div style="flex:1;display:flex;align-items:center;justify-content:center;padding:40px">
    <div style="text-align:center;max-width:520px;width:100%">
      <div
        v-if="loading"
        style="font:400 14px var(--font-mono);letter-spacing:0.4px;color:var(--ov-fg-subtle)"
      >
        Loading spec…
      </div>

      <template v-else>
        <div
          @dragover.prevent="dragOver = true"
          @dragleave.prevent="dragOver = false"
          @drop.prevent="onDrop"
          @click="fileInput?.click()"
          :style="`border:1.5px dashed ${dragOver ? 'var(--ov-accent)' : 'var(--ov-input-border)'};border-radius:12px;padding:48px 32px;cursor:pointer;background:${dragOver ? 'var(--ov-sel)' : 'var(--ov-bg)'};transition:border-color 150ms,background 150ms`"
        >
          <div style="font:400 20px/1.3 var(--font-sans);font-variation-settings:'wght' 540;letter-spacing:-0.3px;margin-bottom:10px">
            OpenAPI YAML 불러오기
          </div>
          <div style="font:300 14px/1.5 var(--font-sans);color:var(--ov-fg-muted)">
            파일을 여기로 드래그하거나 클릭해서 선택하세요
          </div>
          <div style="margin-top:18px">
            <span
              style="display:inline-block;border:1px solid var(--ov-input-border);border-radius:6px;padding:8px 18px;font:500 13px var(--font-sans);color:var(--ov-fg)"
            >
              파일 선택
            </span>
          </div>
          <input ref="fileInput" type="file" accept=".yaml,.yml,.json" @change="onPick" style="display:none" />
        </div>

        <div
          style="margin-top:18px;font:400 12px/1.6 var(--font-mono);letter-spacing:0.2px;color:var(--ov-fg-subtle)"
        >
          또는 URL 파라미터로 지정: <code style="color:var(--ov-accent)">?spec=./api.yaml</code>
        </div>

        <div
          v-if="error"
          style="margin-top:18px;font:400 13px var(--font-mono);color:var(--ov-danger);word-break:break-all"
        >
          ERROR: {{ error }}
        </div>
      </template>
    </div>
  </div>
</template>
