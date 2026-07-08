// Áreas musculares soportadas por el serializer de ejercicios
// (gym_core/serializers/exercise_serializers.py -> ChoiceField)
export const MUSCULAR_AREAS = ['Brazos', 'Pecho', 'Espalda', 'Abdomen', 'Piernas', 'Cardio']

// Mismo set de caracteres inválidos que valida el backend
// (no_invalid_chars en exercise_serializers.py), para dar feedback inmediato
// en el formulario antes de golpear la API.
const INVALID_CHARS = new Set('!@#$%^&*()+=[]{}|\\;:"<>,.?/'.split(''))

export function hasInvalidChars(value) {
  return [...value].some((char) => INVALID_CHARS.has(char))
}

export function validateName(value, { maxLength = 50 } = {}) {
  const name = value.trim()
  if (!name) return 'El nombre es obligatorio.'
  if (name.length > maxLength) return `El nombre no puede superar ${maxLength} caracteres.`
  if (hasInvalidChars(name)) return 'El nombre contiene caracteres inválidos (#, %, @, etc).'
  return null
}

export function validateDescription(value, { maxLength = 500 } = {}) {
  const description = value.trim()
  if (!description) return 'La descripción es obligatoria.'
  if (description.length > maxLength) return `La descripción no puede superar ${maxLength} caracteres.`
  return null
}

export function namesMatch(a, b) {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}
