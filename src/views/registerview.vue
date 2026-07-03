<template>
  <div class="register-container">
    <form @submit.prevent="handleRegister" class="register-box">
      <h2>REGISTRO</h2>
      
      <input v-model="email" type="email" placeholder="Email" required />
      <input v-model="user" type="text" placeholder="Usuario" required />
      <input v-model="password" type="password" placeholder="Contraseña" required />

      <p v-if="authStore.apiError" class="error-text">{{ authStore.apiError }}</p>
      
      <button :disabled="authStore.isLoading">
        {{ authStore.isLoading ? 'CONECTANDO...' : 'REGISTRARSE' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '@/store/auth_store';
import { useRouter } from 'vue-router';

const email = ref('');
const user = ref('');
const password = ref('');

const authStore = useAuthStore();
const router = useRouter();
const handleRegister = async () => {
  const success = await authStore.performRegister({ email: email.value, user: user.value, password: password.value });
  if (success) {
    router.push('/login'); // Redirige al login si el registro es exitoso
  }
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 80vh;
}
.register-box {
  background: var(--bg-color);
  padding: 2rem;
  border: 1px solid var(--accent-green);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 300px;
}
input {
  background: black;
  border: 1px solid var(--accent-green);
  color: var(--text-color);
  padding: 0.5rem;
}
button {
  background: var(--accent-green);
  color: black;
  border: none;
  padding: 0.5rem;
  cursor: pointer;
  font-weight: bold;
  transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}
button:not(:disabled):hover {
  background: var(--soft-green);
  color: var(--text-color);
  box-shadow: 0 0 15px var(--accent-green);
}
button:hover {
  background: var(--soft-green);
  cursor: pointer;
}
</style>