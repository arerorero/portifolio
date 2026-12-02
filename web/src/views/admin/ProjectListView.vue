<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../../api'
import EstadoToggle from '../../components/EstadoToggle.vue'
import type { AdminProject, Estado } from '../../types'

const projects = ref<AdminProject[] | null>(null)
const error = ref('')

onMounted(async () => {
  try {
    projects.value = (await api.admin.list()).projects
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Erro ao carregar.'
  }
})

// RF-12: o toggle grava na hora.
async function toggle(project: AdminProject, estado: Estado) {
  const anterior = project.estado
  project.estado = estado
  try {
    Object.assign(project, await api.admin.setEstado(project.id, estado))
  } catch (e) {
    project.estado = anterior
    error.value = e instanceof Error ? e.message : 'Não foi possível mudar o estado.'
  }
}

// RF-13: excluir pede confirmação.
async function remove(project: AdminProject) {
  if (!confirm(`Excluir "${project.titulo}"? As imagens e o build também serão apagados. Não dá para desfazer.`)) return
  try {
    await api.admin.remove(project.id)
    projects.value = projects.value!.filter((p) => p.id !== project.id)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Não foi possível excluir.'
  }
}
</script>

<template>
  <div class="head">
    <h1>Projetos</h1>
    <RouterLink :to="{ name: 'admin-new' }" class="btn">+ Novo projeto</RouterLink>
  </div>

  <p v-if="error" class="error" role="alert">{{ error }}</p>

  <p v-if="projects && projects.length === 0" class="panel muted empty">
    Nenhum projeto cadastrado. Clique em "Novo projeto" para começar.
  </p>

  <ul v-else-if="projects" class="list">
    <li v-for="project in projects" :key="project.id" class="row panel">
      <div class="thumb">
        <img v-if="project.capa" :src="project.capa" alt="" />
      </div>
      <div class="info">
        <RouterLink :to="{ name: 'admin-edit', params: { id: project.id } }" class="title">
          {{ project.titulo }}
        </RouterLink>
        <div class="meta muted">
          <code>/{{ project.slug }}</code>
          <span>· {{ project.tipo === 'site' ? 'Site' : 'Vitrine' }}</span>
          <span v-if="project.tipo === 'site' && !project.build_atual" class="warn">· sem build</span>
        </div>
      </div>
      <div class="controls">
        <EstadoToggle :model-value="project.estado" @update:model-value="toggle(project, $event)" />
        <div class="actions">
          <RouterLink :to="{ name: 'admin-edit', params: { id: project.id } }" class="btn btn-ghost btn-sm">Editar</RouterLink>
          <button class="btn btn-danger btn-sm" type="button" @click="remove(project)">Excluir</button>
        </div>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 24px;
}
h1 {
  font-size: 28px;
}
.empty {
  text-align: center;
}
.list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 12px;
}
.row {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
}
.thumb {
  width: 72px;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  background: linear-gradient(135deg, #221830, #120e19);
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.title {
  font-weight: 600;
  text-decoration: none;
}
.title:hover {
  color: var(--gold);
}
.meta {
  font-size: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.warn {
  color: var(--gold);
}
.controls {
  display: flex;
  align-items: center;
  gap: 20px;
}
.actions {
  display: flex;
  gap: 8px;
}
@media (max-width: 720px) {
  .row {
    grid-template-columns: 56px minmax(0, 1fr);
  }
  .thumb {
    width: 56px;
  }
  .controls {
    grid-column: 1 / -1;
    justify-content: space-between;
  }
}
</style>
