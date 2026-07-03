import type { LoginCredentials, RegisterCredentials } from '@/domain/auth_credentials';
import  apiClient  from './apiClient';

export const AuthRepository = {
  async login(credentials: LoginCredentials): Promise<any> {
    // ESTA ES LA ESTRUCTURA DEL REQUEST QUE RECIBIRÁ DJANGO
    const payload = {
      username: credentials.user,
      password: credentials.password
    };

    const response = await apiClient.post('login/', payload);

    // Simulación de respuesta de la API (aquí iría tu axios.post)
    return response.data;
  },

  async register(credentials: RegisterCredentials): Promise<any> {
    // ESTA ES LA ESTRUCTURA DEL REQUEST QUE RECIBIRÁ DJANGO
    const payload = {
      email: credentials.email,
      username: credentials.user,
      password: credentials.password
    };

    const response = await apiClient.post('register/', payload);

    // Simulación de respuesta de la API (aquí iría tu axios.post)
    return response.data;
  }
};