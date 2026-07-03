import axios from 'axios';


const apiClient = axios.create({
  baseURL: 'http://localhost:8000/gym_app/', // La URL de tu servidor Django
  headers: {
    'Content-Type': 'application/json',
  },
});

/*
// Interceptor para inyectar el token de autenticación automáticamente
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('user_token'); // O desde tu store de Pinia
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


// Interceptor global de errores (captura las respuestas de tu exception_handler de Django)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 404) {
      console.warn("Recurso no encontrado en el servidor (Ej: No hay plan activo).");
    }
    return Promise.reject(error);
  }
);
*/

export default apiClient;