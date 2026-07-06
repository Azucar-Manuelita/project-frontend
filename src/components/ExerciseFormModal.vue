<script setup>
import { ref, computed } from 'vue'
import BaseModal from './BaseModal.vue'
import ImageDropzone from './ImageDropzone.vue'
import { MUSCULAR_AREAS, validateName, validateDescription, namesMatch } from '../utils/validators'
import { createExercise } from '../services/exercises_repository'
import { extractErrorMessage } from '../services/httpClient'
import '../assets/form-controls.css'

const props = defineProps({
  machines: { type: Array, required: true }, // [{ name }]
  allExercises: { type: Array, required: true }, // [{ name, description, area, machine }]
  presetMachine: { type: String, default: null }, // si se abre desde el detalle de una máquina
})
const emit = defineEmits(['close', 'created'])

const name = ref('')
const description = ref('')
const area = ref(null)
const machine = ref(props.presetMachine || props.machines[0]?.name || '')
const image = ref(null)

const errors = ref({})
const serverError = ref(null)
const isSubmitting = ref(false)

function clearFieldError(field) {
  if (errors.value[field]) delete errors.value[field]
  serverError.value = null
}

const isMachineLocked = computed(() => Boolean(props.presetMachine))

const duplicateLocally = computed(() => {
  if (!machine.value || !name.value.trim()) return false
  return props.allExercises.some(
    (ex) => namesMatch(ex.machine, machine.value) && namesMatch(ex.name, name.value)
  )
})

function validate() {
  const nextErrors = {}

  const nameErr = validateName(name.value)
  if (nameErr) nextErrors.name = nameErr
  else if (duplicateLocally.value) {
    nextErrors.name = 'Ya existe un ejercicio con este nombre en esta máquina.'
  }

  const descErr = validateDescription(description.value)
  if (descErr) nextErrors.description = descErr

  if (!area.value) nextErrors.area = 'Selecciona el área muscular que trabaja.'
  if (!machine.value) nextErrors.machine = 'Selecciona la máquina a la que pertenece.'

  errors.value = nextErrors
  return Object.keys(nextErrors).length === 0
}

async function onSubmit() {
  serverError.value = null
  if (!validate()) return

  isSubmitting.value = true
  try {
    await createExercise({
      name: name.value.trim(),
      description: description.value.trim(),
      area: area.value,
      machine: machine.value,
    })
    emit('created', {
      name: name.value.trim(),
      description: description.value.trim(),
      area: area.value,
      machine: machine.value,
    })
  } catch (err) {
    serverError.value = extractErrorMessage(err, 'No se pudo registrar el ejercicio.')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <BaseModal
    title="Agregar ejercicio"
    subtitle="Ingresa los detalles del nuevo ejercicio para el catálogo"
    @close="emit('close')"
  >
    <div class="field" v-if="!isMachineLocked">
      <label class="field-label" for="exercise-machine">Máquina</label>
      <select
        id="exercise-machine"
        class="field-select"
        v-model="machine"
        @change="clearFieldError('machine')"
      >
        <option v-for="m in props.machines" :key="m.name" :value="m.name">{{ m.name }}</option>
      </select>
      <p v-if="errors.machine" class="field-error">{{ errors.machine }}</p>
    </div>
    <div class="field" v-else>
      <span class="field-label">Máquina</span>
      <p class="locked-machine">{{ machine }}</p>
    </div>

    <div class="two-col">
      <div class="field">
        <label class="field-label" for="exercise-name">Nombre del ejercicio</label>
        <input
          id="exercise-name"
          class="field-input"
          :class="{ 'has-error': errors.name }"
          v-model="name"
          @input="clearFieldError('name')"
          placeholder="Ej. Press Militar con Barra"
          maxlength="50"
        />
        <p v-if="errors.name" class="field-error">{{ errors.name }}</p>
      </div>
    </div>

    <div class="field">
      <span class="field-label">Áreas musculares</span>
      <div class="pill-group">
        <button
          v-for="a in MUSCULAR_AREAS"
          :key="a"
          type="button"
          class="pill"
          :class="{ 'is-selected': area === a }"
          @click="area = a; clearFieldError('area')"
        >
          {{ a }}
        </button>
      </div>
      <p v-if="errors.area" class="field-error">{{ errors.area }}</p>
    </div>

    <div class="field">
      <label class="field-label" for="exercise-description">Descripción breve</label>
      <textarea
        id="exercise-description"
        class="field-textarea"
        :class="{ 'has-error': errors.description }"
        v-model="description"
        @input="clearFieldError('description')"
        placeholder="Describe la técnica correcta, precauciones y beneficios del ejercicio…"
        maxlength="500"
      ></textarea>
      <div class="char-count">{{ description.length }}/500</div>
      <p v-if="errors.description" class="field-error">{{ errors.description }}</p>
    </div>
    
    <p v-if="serverError" class="field-error">{{ serverError }}</p>

    <template #footer>
      <button type="button" class="btn btn-ghost" @click="emit('close')">Cancelar</button>
      <button type="button" class="btn btn-primary" :disabled="isSubmitting" @click="onSubmit">
        {{ isSubmitting ? 'Guardando…' : 'Guardar ejercicio' }}
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
.locked-machine {
  margin: 0;
  padding: 11px 13px;
  background: var(--bg-panel-raised);
  border: 1px solid var(--line-soft);
  border-radius: var(--radius-sm);
  font-size: 14px;
  color: var(--lime);
  font-weight: 600;
}
</style>
