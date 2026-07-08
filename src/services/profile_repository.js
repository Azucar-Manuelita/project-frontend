import { httpClient } from './httpClient'

export function fetchProfile() {
  return httpClient.get('/api/users/profile/').then((res) => res.data)
}

export function fetchProfileCatalog() {
  return httpClient.get('/api/users/profile/data/initial_call').then((res) => res.data)
}

export function fetchLatestTrainingData() {
  return httpClient.get('/api/users/profile/data/latest_data').then((res) => res.data)
}

export function updateTrainingData(payload) {
  return httpClient
    .post('/api/users/profile/data/update_latest_data', payload)
    .then((res) => res.data)
}
