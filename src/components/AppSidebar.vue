<script setup>
import { LayoutDashboard, ListChecks } from '@lucide/vue'

defineProps({
  active: { type: String, required: true }, // 'machines' | 'exercises'
})
const emit = defineEmits(['navigate', 'logout'])
</script>

<template>
  <aside class="sidebar hud-grid">
    <div class="brand">
      <span class="brand-mark">⌁</span>
      <div>
        <p class="display brand-name">PULSO</p>
        <p class="brand-sub mono">PANEL ADMIN</p>
      </div>
    </div>

    <nav class="nav">
      <button
        type="button"
        class="nav-item"
        :class="{ active: active === 'machines' }"
        @click="emit('navigate', 'machines')"
      >
        <LayoutDashboard :size="18" />
        Máquinas
      </button>
      <button
        type="button"
        class="nav-item"
        :class="{ active: active === 'exercises' }"
        @click="emit('navigate', 'exercises')"
      >
        <ListChecks :size="18" />
        Ejercicios
      </button>
    </nav>

    <button type="button" class="logout-btn mono" @click="emit('logout')">Cerrar sesión</button>

    <div class="sidebar-foot mono">
      <p>ING. SOFTWARE 1</p>
      <p class="dim">2016701 · UNAL</p>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 232px;
  flex-shrink: 0;
  background: var(--bg-panel);
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  padding: 22px 16px;
  gap: 30px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 6px;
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

.nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 11px;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--text-mid);
  padding: 11px 12px;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: 0.15s;
}

.nav-item:hover {
  background: var(--bg-panel-raised);
  color: var(--text-hi);
}

.nav-item.active {
  background: var(--lime-glow);
  color: var(--lime);
  font-weight: 600;
}

.logout-btn {
  margin-top: auto;
  background: transparent;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  color: var(--text-mid);
  padding: 9px 12px;
  font-size: 11px;
  letter-spacing: 0.04em;
  cursor: pointer;
  text-align: left;
  transition: 0.15s;
}

.logout-btn:hover {
  border-color: var(--danger);
  color: var(--danger);
}

.sidebar-foot {
  font-size: 10px;
  color: var(--text-low);
  padding: 0 6px;
  line-height: 1.6;
}

.sidebar-foot .dim {
  color: #454b44;
}

@media (max-width: 860px) {
  .sidebar {
    width: 100%;
    flex-direction: row;
    align-items: center;
    border-right: none;
    border-bottom: 1px solid var(--line);
    padding: 14px 16px;
  }
  .nav {
    flex-direction: row;
    margin-left: auto;
  }
  .sidebar-foot {
    display: none;
  }
}
</style>
