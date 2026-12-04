<script setup lang="ts">
import logo from '../assets/brand/logo-transparent.svg'
import { t } from '../i18n'
import LanguageSwitch from './LanguageSwitch.vue'
</script>

<template>
  <header class="site-header">
    <div class="container bar">
      <RouterLink to="/" class="brand" :aria-label="t('nav.home')">
        <img :src="logo" alt="" width="32" height="32" class="logo" />
        <span>arerorero</span>
      </RouterLink>
      <nav class="nav">
        <RouterLink :to="{ path: '/', hash: '#projetos' }" class="nav-link">{{ t('nav.projects') }}</RouterLink>
        <LanguageSwitch />
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(13, 11, 18, 0.82);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
}
.bar {
  height: 60px;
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
  font-size: 19px;
  letter-spacing: 0.08em;
  text-decoration: none;
}
.logo {
  display: block;
  transition: transform 0.2s ease;
}
.brand:hover .logo {
  transform: rotate(-8deg) scale(1.06);
}
.nav {
  display: flex;
  align-items: center;
  gap: 16px;
}
.nav-link {
  text-decoration: none;
  color: var(--muted);
  font-size: 15px;
}
.nav-link:hover {
  color: var(--text);
}
</style>
