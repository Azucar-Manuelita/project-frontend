<script setup>
import { CheckCircle2, Circle, ArrowRight } from '@lucide/vue'

defineProps({
  sessionNumber: { type: Number, required: true },
  routineName: { type: String, required: true },
  isCompleted: { type: Boolean, default: false },
})
defineEmits(['open', 'toggle-complete'])
</script>

<template>
  <div
    class="card"
    role="button"
    tabindex="0"
    @click="$emit('open')"
    @keydown.enter="$emit('open')"
    @keydown.space.prevent="$emit('open')"
  >
    <span class="corner tl"></span>
    <span class="corner br"></span>

    <button
      type="button"
      class="icon-box"
      :class="{ done: isCompleted }"
      :title="isCompleted ? 'Marcar como pendiente' : 'Marcar como completada'"
      @click.stop="$emit('toggle-complete')"
    >
      <CheckCircle2 v-if="isCompleted" :size="20" />
      <Circle v-else :size="20" />
    </button>

    <div class="card-body">
      <span class="mono day-label">DÍA {{ sessionNumber }}</span>
      <h3 class="display card-name">{{ routineName }}</h3>
    </div>

    <div class="card-foot">
      <span class="mono status">{{ isCompleted ? 'COMPLETADA' : 'PENDIENTE' }}</span>
      <ArrowRight :size="15" class="go-icon" />
    </div>
  </div>
</template>

<style scoped>
.card {
  position: relative;
  text-align: left;
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  padding: 20px;
  cursor: pointer;
  transition: transform 0.15s, border-color 0.15s, box-shadow 0.15s;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 132px;
}

.card:hover {
  border-color: var(--lime-dim);
  transform: translateY(-2px);
  box-shadow: 0 14px 30px -14px rgba(166, 255, 0, 0.15);
}

.corner {
  position: absolute;
  width: 10px;
  height: 10px;
  border-color: var(--lime-dim);
  opacity: 0;
  transition: opacity 0.15s;
}
.card:hover .corner {
  opacity: 1;
}
.corner.tl {
  top: 6px;
  left: 6px;
  border-top: 2px solid;
  border-left: 2px solid;
}
.corner.br {
  bottom: 6px;
  right: 6px;
  border-bottom: 2px solid;
  border-right: 2px solid;
}

.icon-box {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  background: var(--bg-panel-raised);
  border: 1px solid var(--line-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-low);
  padding: 0;
  cursor: pointer;
  transition: 0.15s;
}
.icon-box:hover {
  border-color: var(--lime-dim);
}
.icon-box.done {
  color: var(--lime);
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.day-label {
  font-size: 10.5px;
  color: var(--text-low);
  letter-spacing: 0.08em;
}

.card-name {
  font-size: 21px;
  color: var(--text-hi);
  line-height: 1.1;
}

.card-foot {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--text-low);
}

.status {
  font-size: 10.5px;
  letter-spacing: 0.06em;
}

.go-icon {
  color: var(--text-low);
  transition: 0.15s;
}
.card:hover .go-icon {
  color: var(--lime);
  transform: translateX(2px);
}
</style>
