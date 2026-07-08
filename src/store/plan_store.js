import { defineStore } from 'pinia'
import { ref } from 'vue'
import { fetchCurrentPlan, toggleSessionCompletion } from '../services/workout_repository'
import { extractErrorMessage } from '../services/httpClient'

export const usePlanStore = defineStore('plan', () => {
  const isLoading = ref(false)
  const planHeader = ref(null)
  const sessions = ref([])
  const apiError = ref(null)

  // true cuando el backend respondió 404 porque el usuario no tiene plan
  // activo (o no ha llenado sus datos iniciales). El router usa esta bandera
  // para decidir si redirige a OnboardingView; no se maneja con un try-catch
  // en el componente, tal como pide la regla de manejo limpio de errores.
  const hasNoActivePlan = ref(false)
  const isTogglingSession = ref(false)

  /** @returns {Promise<boolean>} true si se cargó un plan activo */
  async function loadCurrentPlan() {
    isLoading.value = true
    apiError.value = null
    hasNoActivePlan.value = false

    try {
      const response = await fetchCurrentPlan()
      planHeader.value = response.data.plan_header
      sessions.value = response.data.sessions
      return true
    } catch (error) {
      if (error?.response?.status === 404) {
        hasNoActivePlan.value = true
      } else {
        apiError.value = extractErrorMessage(
          error,
          'No se pudo cargar tu plan de entrenamiento.'
        )
      }
      return false
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Marca/desmarca una sesión como completada y refleja el cambio de
   * inmediato en la sesión y en el porcentaje de progreso del header,
   * sin tener que recargar todo el plan.
   */
  async function toggleSession(planRoutineId) {
    isTogglingSession.value = true
    try {
      const response = await toggleSessionCompletion(planRoutineId)
      const session = sessions.value.find((s) => s.plan_routine_id === planRoutineId)
      if (session) {
        session.is_completed = response.data.is_completed
      }
      if (planHeader.value && sessions.value.length) {
        const completedCount = sessions.value.filter((s) => s.is_completed).length
        planHeader.value.progress_percentage =
          Math.round((completedCount / sessions.value.length) * 10000) / 100
      }
    } catch (error) {
      apiError.value = extractErrorMessage(
        error,
        'No se pudo actualizar el progreso de la sesión.'
      )
    } finally {
      isTogglingSession.value = false
    }
  }

  return {
    isLoading,
    planHeader,
    sessions,
    apiError,
    hasNoActivePlan,
    isTogglingSession,
    loadCurrentPlan,
    toggleSession,
  }
})
