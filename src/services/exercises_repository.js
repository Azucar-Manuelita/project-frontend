import { httpClient } from './httpClient'

/** GET /gym_app/exercises/ -> [{ name, description, area, machine }] */
export function fetchExercises() {
  return httpClient.get('/exercises/').then((res) => res.data)
}

/** GET /gym_app/exercises_by_machine/<machine_name>/ */
export function fetchExercisesByMachine(machineName) {
  return httpClient
    .get(`/exercises_by_machine/${encodeURIComponent(machineName)}/`)
    .then((res) => res.data)
}

/** POST /gym_app/create_exercise/ { name, description, area, machine } */
export function createExercise(payload) {
  return httpClient.post('/create_exercise/', payload).then((res) => res.data)
}
