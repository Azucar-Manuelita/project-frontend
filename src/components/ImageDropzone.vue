<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: null }, // data URL de la preview
  label: { type: String, default: 'Arrastra o haz clic para subir foto' },
  hint: { type: String, default: 'JPG, PNG hasta 5MB' },
})
const emit = defineEmits(['update:modelValue'])

const isDragging = ref(false)
const inputRef = ref(null)

function readFile(file) {
  if (!file || !file.type.startsWith('image/')) return
  const reader = new FileReader()
  reader.onload = () => emit('update:modelValue', reader.result)
  reader.readAsDataURL(file)
}

function onDrop(event) {
  isDragging.value = false
  readFile(event.dataTransfer.files?.[0])
}

function onPick(event) {
  readFile(event.target.files?.[0])
}

function clear(event) {
  event.stopPropagation()
  emit('update:modelValue', null)
  if (inputRef.value) inputRef.value.value = ''
}
</script>

<template>
  <div
    class="dropzone"
    :class="{ 'is-dragging': isDragging, 'has-image': modelValue }"
    @click="inputRef.click()"
    @dragover.prevent="isDragging = true"
    @dragleave.prevent="isDragging = false"
    @drop.prevent="onDrop"
  >
    <input ref="inputRef" type="file" accept="image/png,image/jpeg" hidden @change="onPick" />

    <template v-if="modelValue">
      <img :src="modelValue" alt="Vista previa" class="preview" />
      <button type="button" class="remove-btn" @click="clear">✕</button>
    </template>

    <template v-else>
      <span class="upload-icon">⇧</span>
      <p class="label">{{ label }}</p>
      <p class="hint">{{ hint }}</p>
    </template>
  </div>
</template>

<style scoped>
.dropzone {
  position: relative;
  border: 1.5px dashed var(--line);
  border-radius: var(--radius-md);
  background: var(--bg-input);
  min-height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  text-align: center;
  padding: 16px;
  transition: 0.15s;
  overflow: hidden;
}

.dropzone:hover,
.dropzone.is-dragging {
  border-color: var(--lime-dim);
  background: var(--bg-panel-raised);
}

.dropzone.has-image {
  padding: 0;
  border-style: solid;
}

.upload-icon {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--bg-panel-raised);
  border: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-mid);
  font-size: 14px;
}

.label {
  margin: 6px 0 0;
  font-size: 12.5px;
  color: var(--text-mid);
}

.hint {
  margin: 0;
  font-size: 11px;
  color: var(--text-low);
}

.preview {
  width: 100%;
  height: 100%;
  min-height: 120px;
  object-fit: cover;
  display: block;
}

.remove-btn {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: none;
  background: rgba(8, 9, 8, 0.75);
  color: var(--text-hi);
  cursor: pointer;
  font-size: 12px;
}

.remove-btn:hover {
  background: var(--danger);
  color: #08090a;
}
</style>
