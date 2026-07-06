<script setup>
import { ref, computed, onMounted } from 'vue'
import { Search } from '@lucide/vue'
import { useRouter } from 'vue-router'

import AppSidebar from '../components/AppSidebar.vue'
import AddMenuButton from '../components/AddMenuButton.vue'
import MachineCard from '../components/MachineCard.vue'
import ExerciseCard from '../components/ExerciseCard.vue'
import EmptyState from '../components/EmptyState.vue'
import MachineFormModal from '../components/MachineFormModal.vue'
import ExerciseFormModal from '../components/ExerciseFormModal.vue'
import ToastStack from '../components/ToastStack.vue'

import { fetchMachines } from '../services/machines_repository'
import { fetchExercises } from '../services/exercises_repository'
import { extractErrorMessage } from '../services/httpClient'
import { useToast } from '../utils/toast'
import { useAuthStore } from '../store/auth_store'

const toast = useToast()
const router = useRouter()
const authStore = useAuthStore()

function handleLogout() {
  authStore.logout()
  router.push('/login')
}

const view = ref('machines') // 'machines' | 'exercises'
const selectedMachine = ref(null)

const machines = ref([])
const exercises = ref([])
const isLoading = ref(true)
const loadError = ref(null)

const machineSearch = ref('')
const exerciseSearch = ref('')

const showMachineModal = ref(false)
const showExerciseModal = ref(false)
const exercisePresetMachine = ref(null)

async function loadAll() {
  isLoading.value = true
  loadError.value = null
  try {
    const [machinesData, exercisesData] = await Promise.all([fetchMachines(), fetchExercises()])
    machines.value = machinesData
    exercises.value = exercisesData
  } catch (err) {
    loadError.value = extractErrorMessage(
      err,
      'No se pudo conectar con el backend. Verifica que esté corriendo y accesible.'
    )
  } finally {
    isLoading.value = false
  }
}

onMounted(loadAll)

function exerciseCountFor(machineName) {
  return exercises.value.filter((ex) => ex.machine === machineName).length
}

const filteredMachines = computed(() => {
  const q = machineSearch.value.trim().toLowerCase()
  if (!q) return machines.value
  return machines.value.filter((m) => m.name.toLowerCase().includes(q))
})

const exercisesForSelectedMachine = computed(() => {
  if (!selectedMachine.value) return []
  return exercises.value.filter((ex) => ex.machine === selectedMachine.value)
})

const filteredAllExercises = computed(() => {
  const q = exerciseSearch.value.trim().toLowerCase()
  if (!q) return exercises.value
  return exercises.value.filter(
    (ex) => ex.name.toLowerCase().includes(q) || ex.machine.toLowerCase().includes(q)
  )
})

function goTo(nextView) {
  view.value = nextView
  selectedMachine.value = null
}

function openMachine(name) {
  selectedMachine.value = name
}

function openAddMachine() {
  showMachineModal.value = true
}

function openAddExercise(presetMachine = null) {
  exercisePresetMachine.value = presetMachine
  showExerciseModal.value = true
}

async function onMachineCreated(newMachine) {
  showMachineModal.value = false
  toast.success(`Máquina "${newMachine.name}" registrada correctamente.`)
  await loadAll()
}

async function onExerciseCreated(newExercise) {
  showExerciseModal.value = false
  toast.success(`Ejercicio "${newExercise.name}" agregado a ${newExercise.machine}.`)
  await loadAll()
}
</script>

<template>
  <div class="shell">
    <AppSidebar :active="view" @navigate="goTo" @logout="handleLogout" />

    <main class="content">
      <header class="topbar">
        <div class="topbar-title">
          <template v-if="view === 'machines' && !selectedMachine">
            <h1 class="display">Máquinas</h1>
            <p class="topbar-sub">Equipo disponible en el gimnasio</p>
          </template>
          <template v-else-if="selectedMachine">
            <button type="button" class="back-link mono" @click="selectedMachine = null">
              ← MÁQUINAS
            </button>
            <h1 class="display">{{ selectedMachine }}</h1>
            <p class="topbar-sub">Ejercicios registrados para esta máquina</p>
          </template>
          <template v-else>
            <h1 class="display">Ejercicios</h1>
            <p class="topbar-sub">Catálogo completo del gimnasio</p>
          </template>
        </div>

        <div class="topbar-actions">
          <div class="search-box">
            <Search :size="15" />
            <input
              v-if="view === 'machines' && !selectedMachine"
              v-model="machineSearch"
              placeholder="Buscar máquina…"
            />
            <input v-else v-model="exerciseSearch" placeholder="Buscar ejercicio…" />
          </div>

          <AddMenuButton
            :has-machines="machines.length > 0"
            @add-machine="openAddMachine"
            @add-exercise="openAddExercise(selectedMachine)"
          />
        </div>
      </header>

      <section class="body">
        <div v-if="isLoading" class="status-msg">Cargando información del gimnasio…</div>

        <div v-else-if="loadError" class="status-msg error">
          <p>{{ loadError }}</p>
          <button type="button" class="btn btn-ghost retry-btn" @click="loadAll">Reintentar</button>
        </div>

        <!-- Vista: detalle de una máquina -->
        <template v-else-if="selectedMachine">
          <div v-if="exercisesForSelectedMachine.length" class="exercise-grid">
            <ExerciseCard
              v-for="ex in exercisesForSelectedMachine"
              :key="ex.name"
              :name="ex.name"
              :description="ex.description"
              :area="ex.area"
            />
          </div>
          <EmptyState
            v-else
            title="Sin ejercicios todavía"
            message="Esta máquina no tiene ejercicios registrados. Agrega el primero para completar su ficha."
          >
            <template #action>
              <button type="button" class="btn btn-primary" @click="openAddExercise(selectedMachine)">
                + Agregar ejercicio
              </button>
            </template>
          </EmptyState>
        </template>

        <!-- Vista: catálogo de máquinas -->
        <template v-else-if="view === 'machines'">
          <div v-if="filteredMachines.length" class="machine-grid">
            <MachineCard
              v-for="m in filteredMachines"
              :key="m.name"
              :name="m.name"
              :exercise-count="exerciseCountFor(m.name)"
              @open="openMachine(m.name)"
            />
          </div>
          <EmptyState
            v-else-if="machines.length === 0"
            title="Aún no hay máquinas"
            message="Registra la primera máquina del gimnasio para empezar a construir el catálogo."
          >
            <template #action>
              <button type="button" class="btn btn-primary" @click="openAddMachine">
                + Registrar máquina
              </button>
            </template>
          </EmptyState>
          <EmptyState
            v-else
            title="Sin resultados"
            message="Ninguna máquina coincide con esa búsqueda."
          />
        </template>

        <!-- Vista: todos los ejercicios -->
        <template v-else>
          <div v-if="filteredAllExercises.length" class="exercise-grid">
            <ExerciseCard
              v-for="ex in filteredAllExercises"
              :key="`${ex.machine}-${ex.name}`"
              :name="ex.name"
              :description="ex.description"
              :area="ex.area"
              :machine="ex.machine"
            />
          </div>
          <EmptyState
            v-else
            title="Sin ejercicios"
            message="No hay ejercicios que coincidan con tu búsqueda o el catálogo está vacío."
          />
        </template>
      </section>
    </main>

    <MachineFormModal
      v-if="showMachineModal"
      :existing-machines="machines"
      @close="showMachineModal = false"
      @created="onMachineCreated"
    />

    <ExerciseFormModal
      v-if="showExerciseModal"
      :machines="machines"
      :all-exercises="exercises"
      :preset-machine="exercisePresetMachine"
      @close="showExerciseModal = false"
      @created="onExerciseCreated"
    />

    <ToastStack />
  </div>
</template>

<style scoped>
.shell {
  display: flex;
  min-height: 100vh;
}

@media (max-width: 860px) {
  .shell {
    flex-direction: column;
  }
}

.content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding: 28px 36px 20px;
  border-bottom: 1px solid var(--line-soft);
  flex-wrap: wrap;
}

.topbar-title h1 {
  font-size: 34px;
  color: var(--text-hi);
}

.topbar-sub {
  margin: 4px 0 0;
  color: var(--text-mid);
  font-size: 13px;
}

.back-link {
  background: none;
  border: none;
  color: var(--lime);
  font-size: 11px;
  cursor: pointer;
  padding: 0 0 8px;
  letter-spacing: 0.06em;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg-input);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 9px 12px;
  color: var(--text-low);
  min-width: 200px;
}

.search-box input {
  background: none;
  border: none;
  outline: none;
  color: var(--text-hi);
  font-size: 13px;
  width: 100%;
}

.search-box input::placeholder {
  color: var(--text-low);
}

.body {
  flex: 1;
  padding: 28px 36px 48px;
  overflow-y: auto;
}

.machine-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 18px;
}

.exercise-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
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

.retry-btn {
  color: var(--text-hi);
}
</style>

<style>
/* Botones compartidos entre estados vacíos / sección body (fuera del scope) */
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
.btn-primary {
  background: var(--lime);
  color: #0a0d09;
  border-color: var(--lime);
}
.btn-primary:hover {
  background: var(--lime-dim);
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
