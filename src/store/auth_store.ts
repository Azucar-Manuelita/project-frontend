import { defineStore } from 'pinia';
import { ref } from 'vue';
import { AuthRepository } from '@/services/auth_repositories';
import type { LoginCredentials, RegisterCredentials } from '@/domain/auth_credentials';

export const useAuthStore = defineStore('auth', () => {
  const isLoading = ref(false);
  const token = ref<string | null>(localStorage.getItem('token'));
  const isStaff = ref<boolean>(localStorage.getItem('isStaff') === 'true');
  const apiError = ref<string | null>(null);

  async function performLogin(credentials: LoginCredentials): Promise<boolean> {
    isLoading.value = true;
    apiError.value = null;

    const response = await AuthRepository.login(credentials)
    .catch((error) => {
      console.error('Error en el repositorio:', error);
      apiError.value = 'Credenciales inválidas';
      return null; // Retornamos null para que 'response' no quede con basura
    });

    console.log('Respuesta del repositorio:', response);

    if (!response) {
      isLoading.value = false; // Equivale al 'finally' en caso de error
      return false;
    }
    if (response.code !== 200) {
      apiError.value = response.error || 'Error desconocido';
      isLoading.value = false;
      return false;
    }

  // 3. Flujo Exitoso: Si llegó aquí, la petición a Django fue un éxito.
    token.value = response.token;
    localStorage.setItem('token', response.token);
    isStaff.value = response.staff;
    localStorage.setItem('isStaff', response.staff.toString());
    isLoading.value = false; // Equivale al 'finally' en caso de éxito
    return true;
  }

  async function performRegister(credentials: RegisterCredentials): Promise<boolean> {
    isLoading.value = true;
    apiError.value = null;
    const response = await AuthRepository.register(credentials)
    .catch((error) => {
      console.error('Error en el repositorio:', error);
      apiError.value = 'Credenciales inválidas';
      return null; // Retornamos null para que 'response' no quede con basura
    });

    console.log('Respuesta del repositorio:', response);

    if (!response) {
      isLoading.value = false; // Equivale al 'finally' en caso de error
      return false;
    }

    if (response.code !== 201) {
      apiError.value = response.error || 'Error desconocido';
      isLoading.value = false;
      return false;
    }

  // 3. Flujo Exitoso: Si llegó aquí, la petición a Django fue un éxito.    
    isLoading.value = false; // Equivale al 'finally' en caso de éxito
    return true;
  }

  return { isLoading, apiError, token, performLogin, performRegister };
});