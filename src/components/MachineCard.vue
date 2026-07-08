<script setup>
import { Dumbbell, ArrowRight } from '@lucide/vue'

defineProps({
  name: { type: String, required: true },
  exerciseCount: { type: Number, default: 0 },
})
defineEmits(['open'])
</script>

<template>
  <button type="button" class="card" @click="$emit('open')">
    <span class="corner tl"></span>
    <span class="corner br"></span>

    <div class="icon-box">
      <Dumbbell :size="20" />
    </div>

    <h3 class="display card-name">{{ name }}</h3>

    <div class="card-foot">
      <span class="mono count">{{ exerciseCount }} EJERCICIO{{ exerciseCount === 1 ? '' : 'S' }}</span>
      <ArrowRight :size="15" class="go-icon" />
    </div>
  </button>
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
  color: var(--lime);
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

.count {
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
