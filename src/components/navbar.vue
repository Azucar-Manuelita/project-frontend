<template>
  <nav class="navbar">
    <div class="logo">GYM_BACKEND_APP</div>
    <div class="nav-links">
      <RouterLink 
        :to="route.name === 'register' ? '/login' : '/register'"
        :class="route.name === 'register' ? 'btn-back' : 'btn-create'"
      >
        {{ route.name === 'register' ? 'VOLVER' : 'CREAR CUENTA' }}
      </RouterLink>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import { RouterLink } from 'vue-router';

// Con esto accedemos a la información de la URL actual en tiempo real
const route = useRoute();
</script>

<style scoped>
.navbar {
  height: 70px; /* Definimos el alto exacto coordinado con el App.vue */
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center; /* Centra verticalmente el logo y el botón */
  border-bottom: 2px solid var(--accent-green);
  box-shadow: 0 4px 10px rgba(0, 255, 65, 0.1); /* Destello sutil verde hacia abajo */
}

.nav-links a {
  text-decoration: none !important; 
}

.logo {
  font-weight: bold;
  font-family: 'Comic Sans MS', Courier, monospace; /* Fuente estilo consola */
  font-size: 1.5rem;
  letter-spacing: 2px;
  color: var(--text-color-alternate);
}

.btn-create {
  background: transparent;
  color: var(--accent-green);
  border: 1px solid var(--accent-green);
  padding: 0.6rem 1.2rem;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}
.btn-create:hover:not(:disabled) {
  background: var(--bg-color);
  font-weight: bold;
  color: var(--accent-green);
  box-shadow: 0 0 15px var(--accent-green);
}
/* Efecto Hover estilo consola/hacker */
.btn-create:hover {
  background: var(--accent-green);
  font-weight: bold;
  color: black;
  box-shadow: 0 0 15px var(--accent-green);
}

/* --- ESTILO BOTÓN VOLVER (ROJO) --- */
.btn-back {
  text-decoration: none;
  background: transparent;
  color: var(--accent-red);
  border: 1px solid var(--accent-red);
  padding: 0.6rem 1.2rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.4s ease;
}

.btn-back:hover {
  background: var(--accent-red);
  color: black;
  box-shadow: 0 0 15px var(--accent-red); /* Destello rojo en el hover */
}
</style>