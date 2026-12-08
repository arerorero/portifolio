<script setup lang="ts">
import { socialLinks } from '../social'

// "icons": só os ícones (introdução). "full": ícone e nome (rodapé).
defineProps<{ variant: 'icons' | 'full' }>()
</script>

<template>
  <ul class="social" :class="variant">
    <li v-for="link in socialLinks" :key="link.kind">
      <a
        :href="link.href"
        :aria-label="variant === 'icons' ? link.label : undefined"
        :title="variant === 'icons' ? link.label : undefined"
        :target="link.external ? '_blank' : undefined"
        :rel="link.external ? 'noopener noreferrer' : undefined"
      >
        <svg v-if="link.kind === 'github'" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57l-.02-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.62-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .32.21.69.82.57A12 12 0 0 0 12 .3"
          />
        </svg>
        <svg v-else-if="link.kind === 'linkedin'" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"
          />
        </svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.9" />
          <path d="m3.5 6.5 8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" />
        </svg>
        <span v-if="variant === 'full'">{{ link.text }}</span>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.social {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  list-style: none;
  margin: 0;
  padding: 0;
}
a {
  display: inline-flex;
  align-items: center;
  color: var(--muted);
  text-decoration: none;
  transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
}
a:hover {
  color: var(--gold);
}
svg {
  flex-shrink: 0;
}

/* Introdução: só ícones, em botões redondos */
.icons {
  gap: 10px;
}
.icons a {
  justify-content: center;
  width: 42px;
  height: 42px;
  border: 1px solid var(--border);
  border-radius: 50%;
}
.icons a:hover {
  border-color: var(--gold);
  background: rgba(212, 175, 55, 0.08);
}
.icons svg {
  width: 19px;
  height: 19px;
}

/* Rodapé: ícone e nome */
.full {
  gap: 8px 20px;
}
.full a {
  gap: 7px;
  font-size: 14px;
}
.full svg {
  width: 15px;
  height: 15px;
}
</style>
