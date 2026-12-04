<script setup lang="ts">
import { computed } from 'vue'
import { localized, t } from '../i18n'
import type { ProjectCard } from '../types'

const props = defineProps<{ project: ProjectCard }>()
const sealed = computed(() => props.project.estado === 'selado')
const titulo = computed(() => localized(props.project, 'titulo'))
const resumo = computed(() => localized(props.project, 'resumo'))
</script>

<template>
  <RouterLink :to="`/${project.slug}`" class="card" :class="{ sealed }">
    <div class="cover">
      <img v-if="project.capa" :src="project.capa" :alt="t('card.coverAlt', { titulo })" loading="lazy" />
      <div v-else class="cover-empty" aria-hidden="true">ᛟ</div>

      <!-- RF-04: selo dourado sobre a capa escurecida -->
      <div v-if="sealed" class="seal" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="64" height="64">
          <circle cx="32" cy="32" r="28" fill="#0d0b12" stroke="var(--gold)" stroke-width="2" />
          <circle cx="32" cy="32" r="22" fill="none" stroke="var(--gold)" stroke-width="1" stroke-dasharray="3 4" />
          <path d="M32 16v32M24 22l8 8 8-8M24 42l8-8 8 8" stroke="var(--gold)" stroke-width="2.4" fill="none" />
        </svg>
      </div>
    </div>

    <div class="body">
      <div class="title-row">
        <h3>{{ titulo }}</h3>
        <span v-if="sealed" class="state">{{ t('card.sealed') }}</span>
        <span v-else-if="project.tipo === 'site'" class="kind">{{ t('card.site') }}</span>
      </div>
      <p v-if="resumo" class="resumo">{{ resumo }}</p>
      <ul v-if="project.tecnologias.length" class="tags">
        <li v-for="tech in project.tecnologias" :key="tech" class="tag">{{ tech }}</li>
      </ul>
    </div>
  </RouterLink>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  text-decoration: none;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}
.card:hover {
  transform: translateY(-3px);
  border-color: var(--support);
  box-shadow: 0 10px 30px rgba(107, 63, 160, 0.18);
}

.cover {
  position: relative;
  aspect-ratio: 16 / 9;
  background: linear-gradient(135deg, #221830, #120e19);
}
.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cover-empty {
  height: 100%;
  display: grid;
  place-items: center;
  font-size: 52px;
  color: var(--border);
}

.body {
  padding: 16px;
  display: grid;
  gap: 10px;
}
.title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}
h3 {
  font-size: 19px;
}
.resumo {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
}
.kind,
.state {
  flex-shrink: 0;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
.kind {
  color: var(--muted);
}
.state {
  color: var(--gold);
}

/* Projeto selado: escurecido e dessaturado, com o selo por cima */
.sealed {
  border-style: dashed;
}
.sealed .cover img,
.sealed .cover-empty {
  filter: grayscale(1) brightness(0.35);
}
.sealed .body {
  opacity: 0.6;
}
.sealed:hover {
  border-color: var(--gold);
  box-shadow: 0 10px 30px rgba(212, 175, 55, 0.08);
}
.seal {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}
.seal svg {
  filter: drop-shadow(0 0 12px rgba(212, 175, 55, 0.35));
}
</style>
