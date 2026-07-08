<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../store/auth_store'
import { useRouter } from 'vue-router'

const email = ref('')
const user = ref('')
const password = ref('')

const authStore = useAuthStore()
const router = useRouter()

const handleRegister = async () => {
  const success = await authStore.performRegister({
    email: email.value,
    user: user.value,
    password: password.value,
  })
  if (success) {
    router.push('/login')
  }
}
</script>

<template>
  <div class="auth-container">
    <form @submit.prevent="handleRegister" class="auth-box">
      <h2 class="display">Crear cuenta</h2>

      <input v-model="email" type="email" placeholder="Email" required />
      <input v-model="user" type="text" placeholder="Usuario" required />
      <input v-model="password" type="password" placeholder="Contraseña" required />

      <p v-if="authStore.apiError" class="error-text">{{ authStore.apiError }}</p>

      <button class="btn btn-primary" type="submit" :disabled="authStore.isLoading">
        {{ authStore.isLoading ? 'Conectando…' : 'Registrarse' }}
      </button>

      <router-link to="/login" class="auth-link mono">¿Ya tienes cuenta? Inicia sesión</router-link>
    </form>
  </div>
</template>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: var(--bg-void);
}

.auth-box {
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 320px;
}

.auth-box h2 {
  color: var(--text-hi);
  font-size: 28px;
  margin-bottom: 4px;
}

.auth-box input {
  background: var(--bg-input);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  color: var(--text-hi);
  padding: 10px 12px;
  font-size: 13.5px;
}

.auth-box input:focus {
  outline: none;
  border-color: var(--lime-dim);
}

.error-text {
  color: var(--danger);
  font-size: 12.5px;
  margin: -4px 0;
}

.auth-link {
  text-align: center;
  color: var(--text-mid);
  font-size: 11.5px;
  text-decoration: none;
  margin-top: 4px;
}

.auth-link:hover {
  color: var(--lime);
}
</style>
