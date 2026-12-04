<script setup lang="ts">
import { useRouter } from 'vue-router'
import { api } from '../../api'
import logo from '../../assets/brand/logo-transparent.svg'

const router = useRouter()

async function logout() {
  await api.logout().catch(() => {})
  await router.replace({ name: 'login' })
}
</script>

<template>
  <header class="admin-header">
    <div class="container bar">
      <RouterLink :to="{ name: 'admin' }" class="brand">
        <img :src="logo" alt="" width="26" height="26" />
        Painel
      </RouterLink>
      <nav class="nav">
        <a href="/" target="_blank" rel="noopener" class="muted link">Ver site ↗</a>
        <button class="btn btn-ghost btn-sm" type="button" @click="logout">Sair</button>
      </nav>
    </div>
  </header>
  <main class="container admin-main">
    <RouterView />
  </main>
</template>

<style scoped>
.admin-header {
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}
.bar {
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-title);
  font-weight: 700;
  letter-spacing: 0.06em;
  text-decoration: none;
  color: var(--gold);
}
.nav {
  display: flex;
  align-items: center;
  gap: 16px;
}
.link {
  text-decoration: none;
  font-size: 15px;
}
.link:hover {
  color: var(--text);
}
.admin-main {
  padding-top: 28px;
  padding-bottom: 64px;
}
</style>
