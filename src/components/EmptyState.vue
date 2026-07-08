<script setup>
defineProps({
  title: { type: String, required: true },
  message: { type: String, required: true },
})
</script>

<template>
  <div class="empty">
    <div class="ring"></div>
    <h3 class="display">{{ title }}</h3>
    <p>{{ message }}</p>
    <slot name="action" />
  </div>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 10px;
  padding: 70px 20px;
  border: 1px dashed var(--line);
  border-radius: var(--radius-lg);
  color: var(--text-mid);
}

.ring {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 2px solid var(--line);
  border-top-color: var(--lime-dim);
  margin-bottom: 4px;
}

.empty h3 {
  font-size: 22px;
  color: var(--text-hi);
}

.empty p {
  margin: 0;
  max-width: 320px;
  font-size: 13.5px;
}
</style>
