<script setup>
import { ref, onMounted } from 'vue'
import { ArrowLeft } from '@lucide/vue'
import { useRouter } from 'vue-router'

import EmptyState from '../components/EmptyState.vue'
import { fetchSessionExercises } from '../services/workout_repository'
import { extractErrorMessage } from '../services/httpClient'

// Mismo patrón que DashboardView.vue (admin): para datos de una sola
// pantalla, sin necesidad de compartir estado con otras vistas, se llama al
// service directamente desde acá con refs locales, en vez de crear un store
// de Pinia para esto.
const props = defineProps({
  planRoutineId: { type: [String, Number], required: true },
})

const router = useRouter()

const exercises = ref([])
const isLoading = ref(true)
const loadError = ref(null)

async function loadExercises() {
  isLoading.value = true
  loadError.value = null
  try {
    const response = await fetchSessionExercises(props.planRoutineId)
    exercises.value = response.data
  } catch (err) {
    loadError.value = extractErrorMessage(err, 'No se pudo cargar el detalle de la sesión.')
  } finally {
    isLoading.value = false
  }
}

onMounted(loadExercises)

function goBack() {
  router.push({ name: 'plan-dashboard' })
}
</script>

<template>
  <div class="shell hud-grid">
    <header class="topbar">
      <button type="button" class="back-link mono" @click="goBack">
        <ArrowLeft :size="14" />
        MI PLAN
      </button>
      <h1 class="display">Ejercicios de la sesión</h1>
    </header>

    <main class="content">
      <div v-if="isLoading" class="status-msg">Cargando ejercicios…</div>

      <div v-else-if="loadError" class="status-msg error">
        <p>{{ loadError }}</p>
        <button type="button" class="btn btn-ghost" @click="loadExercises">Reintentar</button>
      </div>

      <div v-else-if="exercises.length" class="exercise-list">
        <article v-for="ex in exercises" :key="ex.id" class="exercise-row">
          <div class="exercise-info">
            <h3 class="display exercise-name">{{ ex.name }}</h3>
            <span class="mono machine-name">{{ ex.machine_name }}</span>
          </div>
          <div class="exercise-metrics">
            <span class="metric"><b>{{ ex.series }}</b> series</span>
            <span class="metric"><b>{{ ex.repetitions }}</b> reps</span>
          </div>
        </article>
      </div>

      <EmptyState
        v-else
        title="Sin ejercicios"
        message="Esta sesión todavía no tiene ejercicios asignados."
      />
    </main>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.topbar {
  padding: 20px 36px;
  border-bottom: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  background: none;
  border: none;
  color: var(--lime);
  font-size: 11px;
  cursor: pointer;
  letter-spacing: 0.06em;
}

.topbar h1 {
  font-size: 30px;
  color: var(--text-hi);
}

.content {
  flex: 1;
  padding: 28px 36px 48px;
}

.exercise-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.exercise-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  padding: 16px 20px;
  flex-wrap: wrap;
}

.exercise-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.exercise-name {
  font-size: 19px;
  color: var(--text-hi);
}

.machine-name {
  font-size: 10.5px;
  color: var(--text-low);
  letter-spacing: 0.06em;
}

.exercise-metrics {
  display: flex;
  gap: 18px;
  color: var(--text-mid);
  font-size: 13px;
}

.exercise-metrics b {
  color: var(--lime);
}

.status-msg {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
  color: var(--text-mid);
  padding: 80px 20px;
  font-size: 14px;
}

.status-msg.error {
  color: var(--danger);
  border: 1px solid var(--danger);
  border-radius: var(--radius-lg);
  background: var(--danger-glow);
}

.btn {
  border-radius: var(--radius-sm);
  padding: 11px 22px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.03em;
  cursor: pointer;
  transition: 0.15s;
  border: 1px solid transparent;
}
.btn-ghost {
  background: transparent;
  color: var(--text-mid);
  border-color: var(--line);
}
.btn-ghost:hover {
  border-color: var(--lime-dim);
  color: var(--text-hi);
}
</style>
