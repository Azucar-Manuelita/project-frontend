<script setup>
import { onMounted } from 'vue'
import { User, LogOut } from '@lucide/vue'
import { useRouter } from 'vue-router'

import SessionCard from '../components/SessionCard.vue'
import EmptyState from '../components/EmptyState.vue'
import { usePlanStore } from '../store/plan_store'
import { useAuthStore } from '../store/auth_store'

const router = useRouter()
const planStore = usePlanStore()
const authStore = useAuthStore()

// El guard de la ruta '/' (ver router/index.js) ya llamó a loadCurrentPlan()
// antes de entrar acá y ya resolvió el caso "sin plan" redirigiendo a
// OnboardingView. Si llegamos a esta vista es porque sí hay un plan activo
// en el store; igual refrescamos al montar por si el usuario vuelve con el
// botón "atrás" del navegador o recarga la página.
onMounted(() => {
  if (!planStore.planHeader) {
    planStore.loadCurrentPlan()
  }
})

function goToProfile() {
  router.push({ name: 'profile' })
}

function openSession(session) {
  router.push({ name: 'session-detail', params: { planRoutineId: session.plan_routine_id } })
}

function toggleSessionCompletion(session) {
  planStore.toggleSession(session.plan_routine_id)
}

function handleLogout() {
  authStore.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="shell hud-grid">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark">⌁</span>
        <div>
          <p class="display brand-name">PULSO</p>
          <p class="brand-sub mono">MI ENTRENAMIENTO</p>
        </div>
      </div>

      <div class="topbar-actions">
        <button type="button" class="btn btn-ghost" @click="goToProfile">
          <User :size="15" />
          Mi Perfil
        </button>
        <button type="button" class="icon-btn" title="Cerrar sesión" @click="handleLogout">
          <LogOut :size="17" />
        </button>
      </div>
    </header>

    <main class="content">
      <div v-if="planStore.isLoading" class="status-msg">Cargando tu plan de entrenamiento…</div>

      <div v-else-if="planStore.apiError" class="status-msg error">
        <p>{{ planStore.apiError }}</p>
        <button type="button" class="btn btn-ghost retry-btn" @click="planStore.loadCurrentPlan">
          Reintentar
        </button>
      </div>

      <template v-else-if="planStore.planHeader">
        <section class="plan-header">
          <div class="plan-header-info">
            <span class="mono eyebrow">OBJETIVO ACTUAL</span>
            <h1 class="display">{{ planStore.planHeader.goal ?? 'PENDIENTE' }}</h1>
            <p class="plan-sub">
              {{ planStore.planHeader.weekly_frequency }}x por semana ·
              {{ planStore.planHeader.duration_weeks }} semanas
            </p>
          </div>

          <div class="progress-box">
            <span class="mono progress-label">PROGRESO</span>
            <span class="display progress-value">{{ planStore.planHeader.progress_percentage }}%</span>
            <div class="progress-bar">
              <div
                class="progress-fill"
                :style="{ width: `${planStore.planHeader.progress_percentage}%` }"
              ></div>
            </div>
          </div>
        </section>

        <section class="sessions-section">
          <h2 class="display section-title">Sesiones</h2>

          <div v-if="planStore.sessions.length" class="sessions-grid">
            <SessionCard
              v-for="session in planStore.sessions"
              :key="session.plan_routine_id"
              :session-number="session.session_number"
              :routine-name="session.routine_name"
              :is-completed="session.is_completed"
              @open="openSession(session)"
              @toggle-complete="toggleSessionCompletion(session)"
            />
          </div>

          <EmptyState
            v-else
            title="Sin sesiones"
            message="Tu plan activo todavía no tiene sesiones configuradas."
          />
        </section>
      </template>
    </main>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 36px;
  border-bottom: 1px solid var(--line);
  flex-wrap: wrap;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  background: var(--lime);
  color: #0a0d09;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  flex-shrink: 0;
}

.brand-name {
  font-size: 22px;
  line-height: 1;
  color: var(--text-hi);
}

.brand-sub {
  font-size: 9.5px;
  color: var(--text-low);
  letter-spacing: 0.12em;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  color: var(--text-mid);
  cursor: pointer;
  transition: 0.15s;
}
.icon-btn:hover {
  border-color: var(--danger);
  color: var(--danger);
}

.content {
  flex: 1;
  padding: 32px 36px 48px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.plan-header {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  padding: 24px 28px;
}

.plan-header-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.eyebrow {
  font-size: 10.5px;
  color: var(--lime);
  letter-spacing: 0.1em;
}

.plan-header-info h1 {
  font-size: 32px;
  color: var(--text-hi);
}

.plan-sub {
  margin: 0;
  color: var(--text-mid);
  font-size: 13px;
}

.progress-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 180px;
  justify-content: center;
}

.progress-label {
  font-size: 10px;
  color: var(--text-low);
  letter-spacing: 0.08em;
}

.progress-value {
  font-size: 26px;
  color: var(--lime);
}

.progress-bar {
  height: 6px;
  border-radius: 999px;
  background: var(--bg-input);
  border: 1px solid var(--line-soft);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--lime);
  transition: width 0.2s;
}

.section-title {
  font-size: 24px;
  color: var(--text-hi);
  margin-bottom: 16px;
}

.sessions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 18px;
}

.status-msg {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
  color: var(--text-mid);
  padding: 80px 20px;
  font-size: 14px;
}

.status-msg.error {
  color: var(--danger);
  border: 1px solid var(--danger);
  border-radius: var(--radius-lg);
  background: var(--danger-glow);
}

/* Botones locales: no dependemos del bloque <style> sin scope de
   DashboardView.vue (ese es del panel admin y no debería ser una
   dependencia implícita de esta vista). */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border-radius: var(--radius-sm);
  padding: 11px 22px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.03em;
  cursor: pointer;
  transition: 0.15s;
  border: 1px solid transparent;
}
.btn-ghost {
  background: transparent;
  color: var(--text-mid);
  border-color: var(--line);
}
.btn-ghost:hover {
  border-color: var(--lime-dim);
  color: var(--text-hi);
}
</style>

