<script setup>
import { ref, computed, onMounted } from 'vue'
import { LogOut, ArrowRight, ArrowLeft as ArrowLeftIcon } from '@lucide/vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth_store'
import { usePlanStore } from '../store/plan_store'
import {
  fetchAreasCatalog,
  fetchFitnessLevelsCatalog,
  fetchGoalsCatalog,
  classifyUser,
  generateTrainingPlan,
} from '../services/plan_repository'
import { extractErrorMessage } from '../services/httpClient'
import '../assets/form-controls.css'

const router = useRouter()
const authStore = useAuthStore()
const planStore = usePlanStore()

const step = ref(1)

const isLoadingCatalog = ref(true)
const loadError = ref(null)

const areas = ref([])
const levels = ref([])
const goals = ref([])

const levelByArea = ref({})

const goalId = ref('')
const weeklyFrequency = ref(3)
const durationWeeks = ref(8)
const startDate = ref(new Date().toISOString().slice(0, 10))

const isSubmittingStep1 = ref(false)
const isSubmittingStep2 = ref(false)
const submitError = ref(null)

const selectedAreasCount = computed(
  () => Object.values(levelByArea.value).filter((v) => v).length
)

async function loadCatalog() {
  isLoadingCatalog.value = true
  loadError.value = null
  try {
    const [areasRes, levelsRes, goalsRes] = await Promise.all([
      fetchAreasCatalog(),
      fetchFitnessLevelsCatalog(),
      fetchGoalsCatalog(),
    ])
    areas.value = areasRes.data
    levels.value = levelsRes.data
    goals.value = goalsRes.data

    const initial = {}
    for (const area of areas.value) initial[area.id] = ''
    levelByArea.value = initial

    if (goals.value.length) goalId.value = goals.value[0].id
  } catch (err) {
    loadError.value = extractErrorMessage(err, 'No se pudo cargar la información inicial.')
  } finally {
    isLoadingCatalog.value = false
  }
}

onMounted(loadCatalog)

function handleLogout() {
  authStore.logout()
  router.push({ name: 'login' })
}

async function onSubmitStep1() {
  submitError.value = null

  if (selectedAreasCount.value === 0) {
    submitError.value = 'Selecciona un nivel para al menos un área muscular.'
    return
  }

  isSubmittingStep1.value = true
  try {
    const entries = Object.entries(levelByArea.value).filter(([, levelId]) => levelId)
    for (const [areaId, levelId] of entries) {
      const response = await classifyUser({ areaId: Number(areaId), levelId: Number(levelId) })
      if (response.code !== 200 && response.code !== 201) {
        throw new Error(response.error || 'No se pudo guardar tu prueba física.')
      }
    }
    step.value = 2
  } catch (err) {
    submitError.value = extractErrorMessage(err, 'No se pudo guardar tu prueba física.')
  } finally {
    isSubmittingStep1.value = false
  }
}

async function onSubmitStep2() {
  submitError.value = null

  if (!goalId.value) {
    submitError.value = 'Selecciona un objetivo.'
    return
  }

  isSubmittingStep2.value = true
  try {
    const response = await generateTrainingPlan({
      goalId: Number(goalId.value),
      weeklyFrequency: Number(weeklyFrequency.value),
      durationWeeks: Number(durationWeeks.value),
      startDate: startDate.value,
    })

    if (response.code !== 200 && response.code !== 201) {
      throw new Error(response.error || 'No se pudo generar tu plan de entrenamiento.')
    }

    await planStore.loadCurrentPlan()
    router.push({ name: 'plan-dashboard' })
  } catch (err) {
    submitError.value = extractErrorMessage(err, 'No se pudo generar tu plan de entrenamiento.')
  } finally {
    isSubmittingStep2.value = false
  }
}
</script>

<template>
  <div class="shell hud-grid">
    <header class="topbar">
      <button type="button" class="icon-btn" title="Cerrar sesión" @click="handleLogout">
        <LogOut :size="17" />
        <span class="mono">Cerrar sesión</span>
      </button>
    </header>

    <div class="content">
      <span class="mono eyebrow">BIENVENIDO</span>
      <h1 class="display">Configuremos tu plan</h1>

      <div v-if="isLoadingCatalog" class="status-msg">Cargando…</div>

      <div v-else-if="loadError" class="status-msg error">
        <p>{{ loadError }}</p>
        <button type="button" class="btn btn-ghost" @click="loadCatalog">Reintentar</button>
      </div>

      <template v-else>
        <div class="step-indicator mono">Paso {{ step }} de 2</div>

        <section v-if="step === 1" class="step">
          <p class="step-desc">
            Indícanos tu nivel actual en cada área muscular que quieras evaluar.
            Puedes dejar sin evaluar las que no apliquen.
          </p>

          <div class="area-level-grid">
            <div v-for="a in areas" :key="a.id" class="area-level-row">
              <span class="area-name">{{ a.name }}</span>
              <select class="field-select" v-model="levelByArea[a.id]">
                <option value="">— Sin evaluar —</option>
                <option v-for="l in levels" :key="l.id" :value="l.id">{{ l.name }}</option>
              </select>
            </div>
          </div>

          <p v-if="submitError" class="field-error">{{ submitError }}</p>

          <div class="step-actions">
            <button
              type="button"
              class="btn btn-primary"
              :disabled="isSubmittingStep1"
              @click="onSubmitStep1"
            >
              {{ isSubmittingStep1 ? 'Guardando…' : 'Continuar' }}
              <ArrowRight :size="15" />
            </button>
          </div>
        </section>

        <section v-else class="step">
          <p class="step-desc">Ahora define tu objetivo y cómo quieres entrenar.</p>

          <div class="field">
            <label class="field-label" for="ob-goal">Objetivo</label>
            <select id="ob-goal" class="field-select" v-model="goalId">
              <option v-for="g in goals" :key="g.id" :value="g.id">{{ g.name }}</option>
            </select>
          </div>

          <div class="two-col">
            <div class="field">
              <label class="field-label" for="ob-freq">Frecuencia semanal</label>
              <input
                id="ob-freq"
                class="field-input"
                type="number"
                min="1"
                max="7"
                v-model="weeklyFrequency"
              />
            </div>
            <div class="field">
              <label class="field-label" for="ob-duration">Duración (semanas)</label>
              <input
                id="ob-duration"
                class="field-input"
                type="number"
                min="1"
                v-model="durationWeeks"
              />
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="ob-start">Fecha de inicio</label>
            <input id="ob-start" class="field-input" type="date" v-model="startDate" />
          </div>

          <p v-if="submitError" class="field-error">{{ submitError }}</p>

          <div class="step-actions">
            <button type="button" class="btn btn-ghost" @click="step = 1">
              <ArrowLeftIcon :size="15" />
              Atrás
            </button>
            <button
              type="button"
              class="btn btn-primary"
              :disabled="isSubmittingStep2"
              @click="onSubmitStep2"
            >
              {{ isSubmittingStep2 ? 'Generando plan…' : 'Crear mi plan' }}
            </button>
          </div>
        </section>
      </template>
    </div>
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
  justify-content: flex-end;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--text-mid);
  cursor: pointer;
  font-size: 12px;
}

.content {
  flex: 1;
  padding: 36px;
  max-width: 560px;
  margin: 0 auto;
  width: 100%;
}

.eyebrow {
  font-size: 11px;
  color: var(--lime);
  letter-spacing: 0.08em;
}

.display {
  font-size: 30px;
  color: var(--text-hi);
  margin: 8px 0 20px;
}

.status-msg {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
  color: var(--text-mid);
  padding: 60px 20px;
  font-size: 14px;
}
.status-msg.error {
  color: var(--danger);
  border: 1px solid var(--danger);
  border-radius: var(--radius-lg);
  background: var(--danger-glow);
}

.step-indicator {
  font-size: 11px;
  color: var(--text-low);
  margin-bottom: 16px;
}

.step {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.step-desc {
  font-size: 13.5px;
  color: var(--text-mid);
  margin: 0;
  line-height: 1.5;
}

.area-level-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.area-level-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.area-name {
  font-size: 13.5px;
  color: var(--text-hi);
}
.area-level-row .field-select {
  max-width: 200px;
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.step-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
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
  display: inline-flex;
  align-items: center;
  gap: 8px;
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
.btn-primary {
  background: var(--lime);
  color: var(--bg-base, #0a0a0a);
  margin-left: auto;
}
.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
