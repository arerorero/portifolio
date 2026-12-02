<template>
  <header class="site-header">
    <div class="container bar">
      <RouterLink to="/" class="brand" aria-label="Início">
        <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
          <path d="M16 3 27 10v12L16 29 5 22V10z" fill="var(--surface)" stroke="var(--gold)" stroke-width="1.6" />
          <path d="M16 9v14M11 13l5 4 5-4" stroke="var(--action)" stroke-width="2.2" fill="none" />
        </svg>
        <span>Filippo</span>
      </RouterLink>
      <nav>
        <RouterLink :to="{ path: '/', hash: '#projetos' }" class="nav-link">Projetos</RouterLink>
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
.nav-link {
  text-decoration: none;
  color: var(--muted);
  font-size: 15px;
}
.nav-link:hover {
  color: var(--text);
}
</style>
