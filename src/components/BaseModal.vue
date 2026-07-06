<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
const emit = defineEmits(['close'])
</script>

<template>
  <Teleport to="body">
    <div class="overlay" @mousedown.self="emit('close')">
      <div class="panel" role="dialog" aria-modal="true" :aria-label="title">
        <header class="panel-head">
          <div>
            <h2 class="display title">{{ title }}</h2>
            <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
          </div>
          <button type="button" class="close-btn" aria-label="Cerrar" @click="emit('close')">
            ✕
          </button>
        </header>

        <div class="panel-body">
          <slot />
        </div>

        <footer class="panel-foot">
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(4, 5, 4, 0.78);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 100;
  animation: fade-in 0.15s ease-out;
}

.panel {
  width: 100%;
  max-width: 560px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: 0 0 0 1px rgba(166, 255, 0, 0.06), 0 30px 60px -20px rgba(0, 0, 0, 0.7);
  animation: rise-in 0.18s cubic-bezier(0.2, 0.7, 0.3, 1);
}

.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 24px 24px 16px;
  border-bottom: 1px solid var(--line-soft);
  position: sticky;
  top: 0;
  background: var(--bg-panel);
}

.title {
  font-size: 28px;
  color: var(--text-hi);
}

.subtitle {
  margin: 4px 0 0;
  color: var(--text-mid);
  font-size: 13px;
}

.close-btn {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--text-mid);
  cursor: pointer;
  transition: 0.15s;
  font-size: 14px;
  line-height: 1;
}

.close-btn:hover {
  border-color: var(--danger);
  color: var(--danger);
}

.panel-body {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.panel-foot {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px 24px;
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}

@keyframes rise-in {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
}
</style>
