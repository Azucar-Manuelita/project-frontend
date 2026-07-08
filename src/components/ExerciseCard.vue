<script setup>
defineProps({
  name: { type: String, required: true },
  description: { type: String, required: true },
  area: { type: String, required: true },
  machine: { type: String, default: null }, // se muestra solo en la vista "todos los ejercicios"
})
</script>

<template>
  <article class="card">
    <header class="card-head">
      <h4 class="card-name">{{ name }}</h4>
      <span class="area-tag mono">{{ area }}</span>
    </header>
    <p class="card-desc">{{ description }}</p>
    <p v-if="machine" class="card-machine mono">EN {{ machine }}</p>
  </article>
</template>

<style scoped>
.card {
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-left: 3px solid var(--lime-dim);
  border-radius: var(--radius-sm);
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: border-color 0.15s;
}

.card:hover {
  border-color: var(--lime);
  border-left-color: var(--lime);
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.card-name {
  margin: 0;
  font-family: var(--font-body);
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-hi);
}

.area-tag {
  flex-shrink: 0;
  font-size: 10px;
  color: var(--lime);
  background: var(--lime-glow);
  padding: 3px 8px;
  border-radius: 999px;
  letter-spacing: 0.04em;
}

.card-desc {
  margin: 0;
  font-size: 12.5px;
  color: var(--text-mid);
  line-height: 1.5;
}

.card-machine {
  margin: 2px 0 0;
  font-size: 10px;
  color: var(--text-low);
}
</style>
