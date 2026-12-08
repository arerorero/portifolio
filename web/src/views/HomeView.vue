<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { api } from '../api'
import ProjectCard from '../components/ProjectCard.vue'
import SiteHeader from '../components/SiteHeader.vue'
import SocialLinks from '../components/SocialLinks.vue'
import { useSectionLock } from '../composables/useSectionLock'
import { t } from '../i18n'
import type { ProjectList } from '../types'

const list = ref<ProjectList | null>(null)
const error = ref('')

// RF-25: a rolagem trava na introdução ou no início dos projetos.
const projectsEl = ref<HTMLElement | null>(null)
useSectionLock(projectsEl)

// Compensa o cabeçalho fixo no link "#projetos" (regra no <html>, em styles.css).
onMounted(() => document.documentElement.classList.add('home-page'))
onUnmounted(() => document.documentElement.classList.remove('home-page'))

onMounted(async () => {
  try {
    list.value = await api.projects()
  } catch {
    error.value = 'load'
  }
})
</script>

<template>
  <SiteHeader />

  <main>
    <!-- RF-01: introdução visível sem rolar. Edite o texto aqui. -->
    <section class="hero">
      <div class="container hero-inner">
        <p class="eyebrow">arerorero</p>
        <h1>{{ t('home.title') }} <span class="name">Filippo</span></h1>
        <p class="intro">{{ t('home.intro') }}</p>
        <div class="actions">
          <a href="#projetos" class="btn">{{ t('home.cta') }}</a>
          <!-- RF-26: só os ícones na introdução -->
          <SocialLinks variant="icons" />
        </div>
      </div>
      <a href="#projetos" class="scroll-hint" :aria-label="t('home.scroll')">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" fill="none" />
        </svg>
      </a>
    </section>

    <!-- RF-02, RF-03 -->
    <section id="projetos" ref="projectsEl" class="projects">
      <div class="container">
        <div class="projects-head">
          <h2>{{ t('home.projects') }}</h2>
          <p v-if="list" class="counter" :aria-label="t('home.unlockedAria', { ativos: list.ativos, total: list.total })">
            <span class="counter-icon" aria-hidden="true">◆</span>
            <strong>{{ list.ativos }}/{{ list.total }}</strong> {{ t('home.unlocked') }}
          </p>
        </div>

        <p v-if="error" class="error">{{ t('home.loadError') }}</p>
        <p v-else-if="list && list.total === 0" class="empty muted">{{ t('home.empty') }}</p>
        <div v-else-if="list" class="grid">
          <ProjectCard v-for="project in list.projects" :key="project.slug" :project="project" />
        </div>
      </div>

      <!-- Dentro da seção para continuar alcançável com o encaixe da rolagem -->
      <footer class="footer container muted">
        <span>© {{ new Date().getFullYear() }} Filippo · arerorero</span>
        <!-- RF-26: ícone e nome no rodapé -->
        <SocialLinks variant="full" />
      </footer>
    </section>
  </main>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: calc(100svh - 61px);
  display: grid;
  align-items: center;
  background:
    radial-gradient(ellipse 70% 60% at 85% 10%, rgba(158, 27, 63, 0.22), transparent 70%),
    radial-gradient(ellipse 60% 60% at 10% 90%, rgba(107, 63, 160, 0.18), transparent 70%);
  border-bottom: 1px solid var(--border);
}
.hero-inner {
  padding-top: 48px;
  padding-bottom: 72px;
  max-width: 820px;
  margin-left: max(var(--gutter), calc((100% - var(--max)) / 2));
}
.eyebrow {
  margin: 0 0 14px;
  color: var(--gold);
  font-size: 13px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}
h1 {
  font-size: clamp(34px, 7vw, 64px);
  margin-bottom: 20px;
}
.name {
  color: var(--action-hover);
  text-shadow: 0 0 28px rgba(158, 27, 63, 0.55);
}
.intro {
  font-size: clamp(17px, 2.2vw, 20px);
  color: var(--muted);
  max-width: 620px;
  margin: 0 0 32px;
}
.actions {
  display: flex;
  align-items: center;
  gap: 12px 20px;
  flex-wrap: wrap;
}
.scroll-hint {
  position: absolute;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  color: var(--muted);
  animation: float 2.4s ease-in-out infinite;
}
@keyframes float {
  50% {
    transform: translate(-50%, 6px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .scroll-hint {
    animation: none;
  }
}

/* Ocupa pelo menos uma tela: o rodapé fica no fim dela */
.projects {
  min-height: calc(100svh - 61px);
  display: flex;
  flex-direction: column;
  padding-top: 64px;
}
.projects > .container:first-child {
  flex: 1;
  padding-bottom: 48px;
}
.projects-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 28px;
}
h2 {
  font-size: clamp(26px, 4vw, 34px);
}
.counter {
  margin: 0;
  padding: 6px 14px;
  border: 1px solid rgba(212, 175, 55, 0.45);
  border-radius: 999px;
  color: var(--muted);
  font-size: 15px;
}
.counter strong {
  color: var(--gold);
  font-family: var(--font-title);
  letter-spacing: 0.06em;
}
.counter-icon {
  color: var(--gold);
  margin-right: 6px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 20px;
}
.empty {
  padding: 40px 20px;
  text-align: center;
  border: 1px dashed var(--border);
  border-radius: var(--radius);
}
.footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  padding-top: 24px;
  padding-bottom: 32px;
  font-size: 14px;
  border-top: 1px solid var(--border);
}
</style>
