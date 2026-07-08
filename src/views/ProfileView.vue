<script setup>
import { ref, onMounted, computed } from 'vue'
import { ArrowLeft, Pencil, X } from '@lucide/vue'
import { useRouter } from 'vue-router'
import { usePlanStore } from '../store/plan_store'
import {
  fetchProfile,
  fetchProfileCatalog,
  fetchLatestTrainingData,
  updateTrainingData,
} from '../services/profile_repository'
import { extractErrorMessage } from '../services/httpClient'
import '../assets/form-controls.css'

// TODO: backend no expone catálogo de FitnessLevel; hardcodeado hasta que exista.
// user_repository.update_user_areas tampoco guarda fitness_level (campo obligatorio
// del modelo), así que este POST puede fallar en el backend tal como está hoy.
const FITNESS_LEVELS = ['Principiante', 'Intermedio', 'Avanzado']

const router = useRouter()
const planStore = usePlanStore()

const isLoading = ref(true)
const loadError = ref(null)
const profile = ref(null)

const isEditing = ref(false)
const isSaving = ref(false)
const saveError = ref(null)

const catalog = ref({ limitations: [], areas: [] })

const form = ref({
  age: '',
  weight: '',
  limitations: [],
  areasByArea: {},
})

function goBack() {
  router.push({ name: 'plan-dashboard' })
}

async function loadProfile() {
  isLoading.value = true
  loadError.value = null
  try {
    const response = await fetchProfile()
    if (response.code !== 200) {
      throw new Error(response.error || 'No se pudo cargar tu perfil.')
    }
    profile.value = response.data
  } catch (err) {
    loadError.value = extractErrorMessage(err, 'No se pudo cargar tu perfil.')
  } finally {
    isLoading.value = false
  }
}

onMounted(loadProfile)

async function openEdit() {
  saveError.value = null
  isEditing.value = true

  try {
    const [catalogRes, latestRes] = await Promise.all([
      fetchProfileCatalog(),
      fetchLatestTrainingData(),
    ])

    catalog.value = {
      limitations: catalogRes.limitations ?? [],
      areas: catalogRes.areas ?? [],
    }

    const latest = latestRes.data ?? {}
    form.value.age = latest.age ?? ''
    form.value.weight = latest.weight ?? ''
    form.value.limitations = [...(latest.limitations ?? [])]

    const areasByArea = {}
    for (const area of catalog.value.areas) areasByArea[area] = ''
    for (const [area, level] of latest.areas ?? []) {
      areasByArea[area] = level
    }
    form.value.areasByArea = areasByArea
  } catch (err) {
    saveError.value = extractErrorMessage(err, 'No se pudieron cargar los datos para editar.')
  }
}

function closeEdit() {
  isEditing.value = false
  saveError.value = null
}

function toggleLimitation(name) {
  const idx = form.value.limitations.indexOf(name)
  if (idx === -1) form.value.limitations.push(name)
  else form.value.limitations.splice(idx, 1)
}

const areasPayload = computed(() =>
  Object.entries(form.value.areasByArea)
    .filter(([, level]) => level)
    .map(([muscular_area, fitness_level]) => ({ muscular_area, fitness_level }))
)

async function onSubmit() {
  saveError.value = null

  if (!form.value.age || !form.value.weight) {
    saveError.value = 'Edad y peso son obligatorios.'
    return
  }
  if (areasPayload.value.length === 0) {
    saveError.value = 'Selecciona al menos un nivel para tus áreas musculares.'
    return
  }

  isSaving.value = true
  try {
    const response = await updateTrainingData({
      age: Number(form.value.age),
      weight: Number(form.value.weight),
      limitations: form.value.limitations,
      areas: areasPayload.value,
    })

    if (response.code !== 200 && response.code !== 201) {
      throw new Error(response.error || 'No se pudo actualizar tu información.')
    }

    isEditing.value = false
    await loadProfile()
    await planStore.loadCurrentPlan()
  } catch (err) {
    saveError.value = extractErrorMessage(err, 'No se pudo actualizar tu información.')
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <div class="shell hud-grid">
    <header class="topbar">
      <button type="button" class="back-link mono" @click="goBack">
        <ArrowLeft :size="14" />
        DASHBOARD
      </button>
      <h1 class="display">Mi Perfil</h1>
    </header>

    <main class="content">
      <div v-if="isLoading" class="status-msg">Cargando perfil…</div>

      <div v-else-if="loadError" class="status-msg error">
        <p>{{ loadError }}</p>
        <button type="button" class="btn btn-ghost" @click="loadProfile">Reintentar</button>
      </div>

      <template v-else-if="profile">
        <div class="profile-header">
          <div>
            <h2 class="username">{{ profile.basic_data.username }}</h2>
            <span class="mono role">{{ profile.basic_data.role }}</span>
          </div>
          <button type="button" class="btn btn-primary" @click="openEdit">
            <Pencil :size="14" />
            Editar
          </button>
        </div>

        <section class="card-grid">
          <article class="info-card">
            <h3 class="mono card-title">Datos básicos</h3>
            <dl>
              <div><dt>Email</dt><dd>{{ profile.basic_data.email }}</dd></div>
              <div><dt>Edad</dt><dd>{{ profile.basic_data.age }}</dd></div>
              <div><dt>Peso</dt><dd>{{ profile.basic_data.weight }}</dd></div>
            </dl>
          </article>

          <article class="info-card">
            <h3 class="mono card-title">Objetivos</h3>
            <dl>
              <div><dt>Principal</dt><dd>{{ profile.training_goals.primary }}</dd></div>
              <div><dt>Secundario</dt><dd>{{ profile.training_goals.secondary }}</dd></div>
            </dl>
          </article>

          <article class="info-card">
            <h3 class="mono card-title">Periodo de entrenamiento</h3>
            <dl>
              <div><dt>Frecuencia</dt><dd>{{ profile.training_period.days_per_week }}</dd></div>
              <div><dt>Duración</dt><dd>{{ profile.training_period.duration_weeks }}</dd></div>
            </dl>
          </article>

          <article class="info-card">
            <h3 class="mono card-title">Prueba física</h3>
            <ul class="tag-list">
              <li v-for="a in profile.physical_test_results.areas" :key="a.muscular_area">
                {{ a.muscular_area }}: <b>{{ a.fitness_level }}</b>
              </li>
            </ul>
          </article>

          <article class="info-card">
            <h3 class="mono card-title">Limitaciones físicas</h3>
            <ul class="tag-list">
              <li v-for="l in profile.physical_limitations" :key="l.name">
                {{ l.name }} <span class="notes">— {{ l.notes }}</span>
              </li>
            </ul>
          </article>
        </section>
      </template>
    </main>

    <div v-if="isEditing" class="modal-backdrop" @click.self="closeEdit">
      <div class="modal">
        <header class="modal-head">
          <h2 class="display">Actualizar mis datos</h2>
          <button type="button" class="icon-btn" @click="closeEdit"><X :size="18" /></button>
        </header>

        <div class="modal-body">
          <div class="two-col">
            <div class="field">
              <label class="field-label" for="p-age">Edad</label>
              <input id="p-age" class="field-input" type="number" v-model="form.age" min="0" />
            </div>
            <div class="field">
              <label class="field-label" for="p-weight">Peso (kg)</label>
              <input id="p-weight" class="field-input" type="number" v-model="form.weight" min="0" step="0.1" />
            </div>
          </div>

          <div class="field">
            <span class="field-label">Limitaciones físicas</span>
            <div class="pill-group">
              <button
                v-for="l in catalog.limitations"
                :key="l"
                type="button"
                class="pill"
                :class="{ 'is-selected': form.limitations.includes(l) }"
                @click="toggleLimitation(l)"
              >
                {{ l }}
              </button>
            </div>
          </div>

          <div class="field">
            <span class="field-label">Nivel por área muscular (prueba física)</span>
            <div class="area-level-grid">
              <div v-for="a in catalog.areas" :key="a" class="area-level-row">
                <span class="area-name">{{ a }}</span>
                <select class="field-select" v-model="form.areasByArea[a]">
                  <option value="">— Sin evaluar —</option>
                  <option v-for="lvl in FITNESS_LEVELS" :key="lvl" :value="lvl">{{ lvl }}</option>
                </select>
              </div>
            </div>
          </div>

          <p v-if="saveError" class="field-error">{{ saveError }}</p>
        </div>

        <footer class="modal-footer">
          <button type="button" class="btn btn-ghost" @click="closeEdit">Cancelar</button>
          <button type="button" class="btn btn-primary" :disabled="isSaving" @click="onSubmit">
            {{ isSaving ? 'Guardando…' : 'Guardar cambios' }}
          </button>
        </footer>
      </div>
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

.profile-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
}

.username {
  font-size: 26px;
  color: var(--text-hi);
  margin: 0;
}

.role {
  font-size: 11px;
  color: var(--lime);
  letter-spacing: 0.06em;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}

.info-card {
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-left: 3px solid var(--lime-dim);
  border-radius: var(--radius-md);
  padding: 18px 20px;
}

.card-title {
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--text-low);
  margin: 0 0 12px;
}

dl {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
dl div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 13.5px;
}
dt { color: var(--text-mid); }
dd { margin: 0; color: var(--text-hi); font-weight: 600; text-align: right; }

.tag-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13.5px;
  color: var(--text-hi);
}
.tag-list b { color: var(--lime); }
.notes { color: var(--text-low); font-size: 12px; }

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
}
.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.icon-btn {
  background: none;
  border: none;
  color: var(--text-mid);
  cursor: pointer;
  display: inline-flex;
}

.pill-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.pill {
  border: 1px solid var(--line);
  background: transparent;
  color: var(--text-mid);
  border-radius: 999px;
  padding: 7px 14px;
  font-size: 12.5px;
  cursor: pointer;
  transition: 0.15s;
}
.pill.is-selected {
  border-color: var(--lime);
  color: var(--lime);
  background: var(--lime-glow);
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
  flex-shrink: 0;
}
.area-level-row .field-select {
  max-width: 200px;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 50;
}

.modal {
  background: var(--bg-panel-raised, var(--bg-panel));
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  width: 100%;
  max-width: 560px;
  max-height: 88vh;
  display: flex;
  flex-direction: column;
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--line);
}
.modal-head h2 {
  font-size: 20px;
  margin: 0;
}

.modal-body {
  padding: 20px 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 24px;
  border-top: 1px solid var(--line);
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
</style>
