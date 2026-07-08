<script setup>
import { useToast } from '../utils/toast'

const { toasts, dismiss } = useToast()
</script>

<template>
  <div class="stack">
    <TransitionGroup name="toast">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="t.type" @click="dismiss(t.id)">
        <span class="marker"></span>
        <p>{{ t.message }}</p>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.stack {
  position: fixed;
  top: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 200;
  max-width: 340px;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 13px 15px;
  box-shadow: 0 12px 30px -10px rgba(0, 0, 0, 0.6);
  cursor: pointer;
}

.toast p {
  margin: 0;
  font-size: 13.5px;
  color: var(--text-hi);
  line-height: 1.4;
}

.marker {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 5px;
  flex-shrink: 0;
}

.toast.success {
  border-color: var(--lime-dim);
}
.toast.success .marker {
  background: var(--lime);
  box-shadow: 0 0 8px var(--lime);
}

.toast.error {
  border-color: var(--danger);
}
.toast.error .marker {
  background: var(--danger);
  box-shadow: 0 0 8px var(--danger);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(20px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
