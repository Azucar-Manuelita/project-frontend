import axios from 'axios'

// El backend Django expone todo bajo el prefijo /gym_app/ (ver config/urls.py).
// Misma convención de baseURL que usa el proyecto Example (services/apiClient.ts).
const baseURL = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/gym_app`

export const httpClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor de request: inyecta el token guardado tras el login (auth_store)
// en cada petición saliente. Reemplaza el token estático por variable de
// entorno que usaba la versión anterior de este archivo (api/http.js),
// siguiendo el patrón que Example dejaba preparado (y comentado) en
// services/apiClient.ts.
httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Token ${token}`
  }
  return config
})

// Interceptor de response: si el token quedó inválido/expirado, limpiamos la
// sesión local para forzar un nuevo login la próxima vez que se navegue a una
// ruta protegida.
httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('isStaff')
    }
    return Promise.reject(error)
  }
)

/**
 * Normaliza los errores de axios/DRF a un mensaje de texto legible,
 * priorizando los mensajes de validación del serializer.
 */
export function extractErrorMessage(error, fallback = 'Ocurrió un error inesperado.') {
  const data = error?.response?.data

  if (!data) return error?.message || fallback

  if (typeof data === 'string') return data
  if (data.error) return data.error
  if (data.message) return data.message
  if (data.detail) return data.detail

  // Errores de validación del serializer: { campo: ["mensaje"] }
  const firstKey = Object.keys(data)[0]
  if (firstKey) {
    const value = data[firstKey]
    const text = Array.isArray(value) ? value[0] : value
    if (typeof text === 'string') return text
  }

  return fallback
}
