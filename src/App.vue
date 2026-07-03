<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import navbar from './components/navbar.vue'
</script>
<template>
  <header>
    <navbar/>
  </header>
  <main>
    <router-view class="app-body"/>
  </main>
</template>

<style scoped>
/* Estructura para asegurar que el contenido ocupe el espacio restante */
header {
  width: 100%;
  position: fixed; /* Mantiene la barra siempre arriba al hacer scroll */
  top: 0;
  left: 0;
  z-index: 1000; /* Asegura que la barra esté por encima de todo */
  background-color: var(--bg-navbar);
}

.app-body {
  margin-top: 70px; /* Almohadilla superior para que el Navbar fijo no tape el Login */
  min-height: calc(100vh - 70px); /* Ocupa el 100% del alto restante de la pantalla */
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
