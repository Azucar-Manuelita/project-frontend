import { httpClient } from './httpClient'

/** GET /gym_app/machines/ -> [{ name }] */
export function fetchMachines() {
  return httpClient.get('/machines/').then((res) => res.data)
}

/** POST /gym_app/create_machine/ { name } */
export function createMachine(name) {
  return httpClient.post('/create_machine/', { name }).then((res) => res.data)
}
