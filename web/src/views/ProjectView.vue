<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ApiError, api } from '../api'
import MessagePage from '../components/MessagePage.vue'
import SiteHeader from '../components/SiteHeader.vue'
import { locale, localized, t } from '../i18n'
import type { PublicProject } from '../types'

const props = defineProps<{ slug: string }>()

const project = ref<PublicProject | null>(null)
const status = ref<'loading' | 'ok' | 'not-found' | 'error'>('loading')
const lightbox = ref<string | null>(null)

watch(
  () => props.slug,
  async (slug) => {
    status.value = 'loading'
    try {
      project.value = await api.project(slug)
      status.value = 'ok'
    } catch (e) {
      status.value = e instanceof ApiError && e.status === 404 ? 'not-found' : 'error'
    }
  },
  { immediate: true },
)

const titulo = computed(() => (project.value ? localized(project.value, 'titulo') : ''))

// O título da aba acompanha o projeto e o idioma escolhido.
watch([titulo, locale], () => {
  if (titulo.value) document.title = `${titulo.value} · arerorero's`
})

const full = computed(() => (project.value && project.value.estado === 'ativo' ? project.value : null))

const resumo = computed(() => (full.value ? localized(full.value, 'resumo') : ''))
const paragraphs = computed(() =>
  full.value
    ? localized(full.value, 'descricao')
        .split(/\n{2,}/)
        .filter(Boolean)
    : [],
)

const linkKeys = ['github', 'download', 'loja'] as const
const links = computed(() => {
  if (!full.value) return []
  return linkKeys
    .filter((key) => full.value!.links[key])
    .map((key) => ({ key, label: t(`project.link.${key}`), href: full.value!.links[key]! }))
})
</script>

<template>
  <SiteHeader />

  <MessagePage v-if="status === 'not-found'" rune="☠" title="404" :message="t('notFound.message')" />
  <MessagePage
    v-else-if="status === 'error'"
    rune="⚠"
    :title="t('project.errorTitle')"
    :message="t('project.errorMessage')"
  />
  <!-- RF-08 -->
  <MessagePage
    v-else-if="project && project.estado === 'selado'"
    rune="ᛟ"
    :title="t('sealed.title')"
    :message="t('sealed.message')"
  />

  <!-- RF-05: mesmo layout para todos os projetos -->
  <main v-else-if="full" class="container project">
    <RouterLink :to="{ path: '/', hash: '#projetos' }" class="back">{{ t('project.back') }}</RouterLink>

    <header class="head">
      <div>
        <h1>{{ titulo }}</h1>
        <p v-if="resumo" class="resumo">{{ resumo }}</p>
      </div>
      <div class="ctas">
        <!-- RF-06 -->
        <a v-if="full.tipo === 'site' && full.url" :href="full.url" class="btn" target="_blank" rel="noopener">
          {{ t('project.open') }}
        </a>
        <!-- RF-07 -->
        <a
          v-for="link in links"
          :key="link.key"
          :href="link.href"
          class="btn btn-ghost"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ link.label }}
        </a>
      </div>
    </header>

    <img v-if="full.capa" :src="full.capa" :alt="t('card.coverAlt', { titulo })" class="cover" />

    <div class="content">
      <section class="descricao">
        <h2>{{ t('project.about') }}</h2>
        <p v-for="(paragraph, i) in paragraphs" :key="i">{{ paragraph }}</p>
        <p v-if="!paragraphs.length" class="muted">{{ t('project.noDescription') }}</p>
      </section>

      <aside v-if="full.tecnologias.length" class="techs">
        <h2>{{ t('project.tech') }}</h2>
        <ul class="tags">
          <li v-for="tech in full.tecnologias" :key="tech" class="tag">{{ tech }}</li>
        </ul>
      </aside>
    </div>

    <section v-if="full.galeria.length" class="galeria">
      <h2>{{ t('project.gallery') }}</h2>
      <div class="gallery-grid">
        <button v-for="img in full.galeria" :key="img" class="thumb" type="button" @click="lightbox = img">
          <img :src="img" :alt="t('project.imageAlt', { titulo })" loading="lazy" />
        </button>
      </div>
    </section>

    <div v-if="lightbox" class="lightbox" role="dialog" :aria-label="t('project.zoomed')" @click="lightbox = null">
      <img :src="lightbox" alt="" />
      <button class="btn btn-ghost close" type="button" @click="lightbox = null">{{ t('project.close') }}</button>
    </div>
  </main>
</template>

<style scoped>
.project {
  padding-top: 28px;
  padding-bottom: 64px;
}
.back {
  display: inline-block;
  margin-bottom: 24px;
  color: var(--muted);
  text-decoration: none;
  font-size: 15px;
}
.back:hover {
  color: var(--text);
}
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
}
h1 {
  font-size: clamp(30px, 5vw, 46px);
}
.resumo {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 18px;
  max-width: 640px;
}
.ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.cover {
  width: 100%;
  max-height: 520px;
  object-fit: cover;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  margin-bottom: 36px;
}
.content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 40px;
}
@media (max-width: 760px) {
  .content {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}
h2 {
  font-size: 20px;
  margin-bottom: 14px;
  color: var(--text);
}
.descricao p {
  margin: 0 0 16px;
  white-space: pre-line;
}
.techs {
  align-self: start;
  padding: 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
.galeria {
  margin-top: 48px;
}
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
  gap: 14px;
}
.thumb {
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;
  background: var(--surface);
  cursor: zoom-in;
  aspect-ratio: 4 / 3;
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.2s ease;
}
.thumb:hover img {
  transform: scale(1.04);
}
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  background: rgba(13, 11, 18, 0.94);
  cursor: zoom-out;
}
.lightbox img {
  max-height: 85vh;
  border-radius: 8px;
}
.close {
  position: absolute;
  top: 16px;
  right: 16px;
}
</style>
