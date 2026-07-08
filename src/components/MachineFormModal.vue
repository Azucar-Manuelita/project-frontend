<script setup>
import { ref, computed } from 'vue'
import BaseModal from './BaseModal.vue'
import ImageDropzone from './ImageDropzone.vue'
import { MUSCULAR_AREAS, validateName, namesMatch } from '../utils/validators'
import { createMachine } from '../services/machines_repository'
import { extractErrorMessage } from '../services/httpClient'
import '../assets/form-controls.css'

const props = defineProps({
  existingMachines: { type: Array, required: true }, // [{ name }]
})
const emit = defineEmits(['close', 'created'])

const name = ref('')
const selectedAreas = ref([])
const image = ref(null)
const nameError = ref(null)
const serverError = ref(null)
const isSubmitting = ref(false)

// Nota UdG_1: el nombre de la máquina debe quedar en mayúscula
function onNameInput(event) {
  name.value = event.target.value.toUpperCase()
  nameError.value = null
  serverError.value = null
}

const duplicateLocally = computed(() =>
  props.existingMachines.some((m) => namesMatch(m.name, name.value))
)

async function onSubmit() {
  serverError.value = null
  const error = validateName(name.value)
  if (error) {
    nameError.value = error
    return
  }
  if (duplicateLocally.value) {
    nameError.value = 'Ya existe una máquina con este nombre.'
    return
  }

  isSubmitting.value = true
  try {
    await createMachine(name.value.trim())
    emit('created', { name: name.value.trim() })
  } catch (err) {
    serverError.value = extractErrorMessage(err, 'No se pudo registrar la máquina.')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <BaseModal title="Registrar máquina" @close="emit('close')">
    <div class="field">
      <label class="field-label" for="machine-name">Nombre de la máquina</label>
      <input
        id="machine-name"
        class="field-input"
        :class="{ 'has-error': nameError }"
        :value="name"
        @input="onNameInput"
        placeholder="EJ. PRESS DE BANCA OLÍMPICO"
        maxlength="50"
      />
      <p v-if="nameError" class="field-error">{{ nameError }}</p>
      <p v-else class="field-hint">Solo mayúsculas, sin caracteres especiales (#, %, @...).</p>
    </div>

    <p v-if="serverError" class="field-error">{{ serverError }}</p>

    <template #footer>
      <button type="button" class="btn btn-ghost" @click="emit('close')">Cancelar</button>
      <button type="button" class="btn btn-primary" :disabled="isSubmitting" @click="onSubmit">
        {{ isSubmitting ? 'Guardando…' : 'Guardar' }}
      </button>
    </template>
  </BaseModal>
</template>
