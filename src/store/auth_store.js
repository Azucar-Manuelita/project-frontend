import { defineStore } from 'pinia'
import { ref } from 'vue'
import { AuthRepository } from '../services/auth_repository'

export const useAuthStore = defineStore('auth', () => {
  const isLoading = ref(false)
  const token = ref(localStorage.getItem('token'))
  const isStaff = ref(localStorage.getItem('isStaff') === 'true')
  const apiError = ref(null)

  /** @param {{user: string, password: string}} credentials */
  async function performLogin(credentials) {
    isLoading.value = true
    apiError.value = null

    const response = await AuthRepository.login(credentials).catch((error) => {
      console.error('Error en el repositorio:', error)
      apiError.value = 'Credenciales inválidas'
      return null
    })

    if (!response) {
      isLoading.value = false
      return false
    }
    if (response.code !== 200) {
      apiError.value = response.error || 'Error desconocido'
      isLoading.value = false
      return false
    }

    token.value = response.token
    localStorage.setItem('token', response.token)
    isStaff.value = response.staff
    localStorage.setItem('isStaff', String(response.staff))
    isLoading.value = false
    return true
  }

  /** @param {{email: string, user: string, password: string}} credentials */
  async function performRegister(credentials) {
    isLoading.value = true
    apiError.value = null

    const response = await AuthRepository.register(credentials).catch((error) => {
      console.error('Error en el repositorio:', error)
      apiError.value = 'Credenciales inválidas'
      return null
    })

    if (!response) {
      isLoading.value = false
      return false
    }
    if (response.code !== 201) {
      apiError.value = response.error || 'Error desconocido'
      isLoading.value = false
      return false
    }

    isLoading.value = false
    return true
  }

  // No existía en Example (que aún no tenía un dashboard al que volver);
  // lo agregamos para poder cerrar sesión desde el panel del gimnasio.
  function logout() {
    token.value = null
    isStaff.value = false
    localStorage.removeItem('token')
    localStorage.removeItem('isStaff')
  }

  return { isLoading, apiError, token, isStaff, performLogin, performRegister, logout }
})
