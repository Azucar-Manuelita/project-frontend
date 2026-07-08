import { httpClient } from './httpClient'

/**
 * GET /gym_app/api/workouts/current/
 * -> { code: 200, data: { plan_header: {...}, sessions: [...] } }
 *
 * Si el usuario no tiene un plan activo, el exception_handler global del
 * backend responde 404 con { detail: "..." } (ObjectDoesNotExist). Ese caso
 * no se maneja acá con try/catch: se deja propagar para que quien llame
 * (plan_store) decida qué hacer, siguiendo la misma idea que ya usa
 * extractErrorMessage en el resto del proyecto.
 */
export function fetchCurrentPlan() {
  return httpClient.get('/api/workouts/current/').then((res) => res.data)
}

/**
 * GET /gym_app/api/workouts/sessions/<plan_routine_id>/exercises/
 * -> { code: 200, data: [{ id, name, machine_name, series, repetitions }] }
 */
export function fetchSessionExercises(planRoutineId) {
  return httpClient
    .get(`/api/workouts/sessions/${planRoutineId}/exercises/`)
    .then((res) => res.data)
}

/**
 * POST /gym_app/api/workouts/sessions/<plan_routine_id>/toggle-completion/
 * -> { code: 200, data: { plan_routine_id, is_completed } }
 *
 * Marca la sesión como completada si estaba pendiente, o la desmarca si ya
 * estaba completada (toggle).
 */
export function toggleSessionCompletion(planRoutineId) {
  return httpClient
    .post(`/api/workouts/sessions/${planRoutineId}/toggle-completion/`)
    .then((res) => res.data)
}
