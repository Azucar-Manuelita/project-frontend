<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  hasMachines: { type: Boolean, required: true },
})
const emit = defineEmits(['add-machine', 'add-exercise'])

const isOpen = ref(false)
const rootRef = ref(null)

function toggle() {
  isOpen.value = !isOpen.value
}

function pick(action) {
  isOpen.value = false
  emit(action)
}

function onClickOutside(event) {
  if (rootRef.value && !rootRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<template>
  <div class="add-menu" ref="rootRef">
    <button type="button" class="add-btn" @click="toggle">
      <span class="plus">+</span> AGREGAR
    </button>

    <div v-if="isOpen" class="dropdown">
      <!-- Flujo normal 2.a: si no hay máquinas, solo se puede agregar máquina -->
      <button type="button" class="option" @click="pick('add-machine')">
        <span class="option-title">Agregar máquina</span>
        <span class="option-desc">Registra un nuevo equipo del gimnasio</span>
      </button>

      <button
        type="button"
        class="option"
        :disabled="!props.hasMachines"
        :title="!props.hasMachines ? 'Registra primero una máquina' : ''"
        @click="props.hasMachines && pick('add-exercise')"
      >
        <span class="option-title">Agregar ejercicio</span>
        <span class="option-desc">
          {{ props.hasMachines ? 'Vincúlalo a una máquina existente' : 'Requiere una máquina registrada' }}
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.add-menu {
  position: relative;
}

.add-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--lime);
  color: #0a0d09;
  border: none;
  border-radius: var(--radius-sm);
  padding: 11px 20px;
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  cursor: pointer;
  box-shadow: 0 0 22px -4px var(--lime-glow);
  transition: transform 0.12s, background 0.15s;
}

.add-btn:hover {
  background: var(--lime-dim);
}
.add-btn:active {
  transform: scale(0.97);
}

.plus {
  font-size: 16px;
  line-height: 1;
}

.dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 240px;
  background: var(--bg-panel-raised);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.7);
  overflow: hidden;
  z-index: 50;
  animation: drop-in 0.14s ease-out;
}

.option {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  width: 100%;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--line-soft);
  padding: 12px 14px;
  text-align: left;
  cursor: pointer;
  color: var(--text-hi);
}

.option:last-child {
  border-bottom: none;
}

.option:hover:not(:disabled) {
  background: rgba(166, 255, 0, 0.06);
}

.option:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.option-title {
  font-size: 13.5px;
  font-weight: 600;
}

.option-desc {
  font-size: 11.5px;
  color: var(--text-mid);
}

@keyframes drop-in {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
}
</style>
