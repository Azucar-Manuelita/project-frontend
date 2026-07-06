import { httpClient } from './httpClient'

// Mismo contrato que Example (services/auth_repositories.ts), adaptado a
// nuestro httpClient compartido con el resto del panel de gimnasio.
export const AuthRepository = {
  /** @param {import('../domain/auth_credentials').LoginCredentials} credentials */
  async login(credentials) {
    const payload = {
      username: credentials.user,
      password: credentials.password,
    }
    const response = await httpClient.post('/login/', payload)
    return response.data
  },

  /** @param {import('../domain/auth_credentials').RegisterCredentials} credentials */
  async register(credentials) {
    const payload = {
      email: credentials.email,
      username: credentials.user,
      password: credentials.password,
    }
    const response = await httpClient.post('/register/', payload)
    return response.data
  },
}
