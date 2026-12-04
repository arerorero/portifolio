<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ApiError, api } from '../../api'
import EstadoToggle from '../../components/EstadoToggle.vue'
import type { AdminProject, Links, ProjectInput } from '../../types'

const props = defineProps<{ id?: number }>()
const router = useRouter()

const MAX_IMAGE = 5 * 1024 * 1024
const MAX_ZIP = 50 * 1024 * 1024
const IMAGE_TYPES = 'image/png,image/jpeg,image/webp'

const project = ref<AdminProject | null>(null)
const reserved = ref<string[]>([])
const projectUrlTemplate = ref('')

const form = reactive({
  slug: '',
  titulo: '',
  resumo: '',
  descricao: '',
  titulo_en: '',
  resumo_en: '',
  descricao_en: '',
  tipo: 'site' as ProjectInput['tipo'],
  estado: 'selado' as ProjectInput['estado'],
  tecnologias: '',
  links: { github: '', download: '', loja: '' } as Required<Links>,
})
const slugTouched = ref(false)
const errors = reactive<Record<string, string>>({})
const message = ref('')
const saving = ref(false)
const uploading = ref<'' | 'capa' | 'galeria' | 'build'>('')
const uploadError = reactive({ capa: '', galeria: '', build: '' })

const isNew = computed(() => props.id === undefined)

api
  .meta()
  .then((meta) => {
    reserved.value = meta.reservedSlugs
    projectUrlTemplate.value = meta.projectUrlTemplate
  })
  .catch(() => {})

function fill(p: AdminProject) {
  project.value = p
  Object.assign(form, {
    slug: p.slug,
    titulo: p.titulo,
    resumo: p.resumo,
    descricao: p.descricao,
    titulo_en: p.titulo_en,
    resumo_en: p.resumo_en,
    descricao_en: p.descricao_en,
    tipo: p.tipo,
    estado: p.estado,
    tecnologias: p.tecnologias.join(', '),
    links: { github: p.links.github ?? '', download: p.links.download ?? '', loja: p.links.loja ?? '' },
  })
  slugTouched.value = true
}

watch(
  () => props.id,
  async (id) => {
    if (id === undefined) return
    try {
      fill(await api.admin.get(id))
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) await router.replace({ name: 'admin' })
      else message.value = e instanceof Error ? e.message : 'Erro ao carregar.'
    }
  },
  { immediate: true },
)

// Sugere o slug a partir do título enquanto o slug não foi editado à mão.
const toSlug = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63)

watch(
  () => form.titulo,
  (titulo) => {
    if (!slugTouched.value) form.slug = toSlug(titulo)
  },
)

// RF-15: checagem imediata no navegador. O servidor valida de novo (e a unicidade).
const slugError = computed(() => {
  const slug = form.slug
  if (!slug) return ''
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return 'Use só letras minúsculas, números e hífen (sem hífen no começo, no fim ou repetido).'
  }
  if (reserved.value.includes(slug)) return `O slug "${slug}" é reservado.`
  return ''
})

const projectUrl = computed(() =>
  project.value && projectUrlTemplate.value ? projectUrlTemplate.value.replace('{slug}', project.value.slug) : '',
)

function toInput(): ProjectInput {
  return {
    slug: form.slug.trim(),
    titulo: form.titulo,
    resumo: form.resumo,
    descricao: form.descricao,
    titulo_en: form.titulo_en,
    resumo_en: form.resumo_en,
    descricao_en: form.descricao_en,
    tipo: form.tipo,
    estado: form.estado,
    tecnologias: form.tecnologias
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    links: form.tipo === 'vitrine' ? { ...form.links } : {},
  }
}

async function save() {
  for (const key of Object.keys(errors)) delete errors[key]
  message.value = ''
  if (slugError.value) {
    errors.slug = slugError.value
    return
  }
  saving.value = true
  try {
    if (isNew.value) {
      const created = await api.admin.create(toInput())
      await router.replace({ name: 'admin-edit', params: { id: created.id } })
      message.value = 'Projeto criado. Agora envie a capa, a galeria e o build.'
    } else {
      fill(await api.admin.update(props.id!, toInput()))
      message.value = 'Alterações salvas.'
    }
  } catch (e) {
    if (e instanceof ApiError && e.field) errors[e.field] = e.message
    else message.value = e instanceof Error ? e.message : 'Não foi possível salvar.'
  } finally {
    saving.value = false
  }
}

async function remove() {
  if (!project.value) return
  if (!confirm(`Excluir "${project.value.titulo}"? As imagens e o build também serão apagados. Não dá para desfazer.`)) return
  await api.admin.remove(project.value.id)
  await router.replace({ name: 'admin' })
}

// ---------- Uploads (RF-16, RF-17) ----------

function pickFiles(event: Event): File[] {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''
  return files
}

async function runUpload(kind: 'capa' | 'galeria' | 'build', action: () => Promise<AdminProject>) {
  uploadError[kind] = ''
  uploading.value = kind
  try {
    project.value = await action()
  } catch (e) {
    uploadError[kind] = e instanceof Error ? e.message : 'O envio falhou.'
  } finally {
    uploading.value = ''
  }
}

function checkImages(files: File[], kind: 'capa' | 'galeria') {
  const big = files.find((f) => f.size > MAX_IMAGE)
  if (big) {
    uploadError[kind] = `"${big.name}" passa de 5 MB.`
    return false
  }
  return files.length > 0
}

function onCapa(event: Event) {
  const files = pickFiles(event)
  if (!project.value || !checkImages(files, 'capa')) return
  runUpload('capa', () => api.admin.uploadCapa(project.value!.id, files[0]))
}

function onGaleria(event: Event) {
  const files = pickFiles(event)
  if (!project.value || !checkImages(files, 'galeria')) return
  runUpload('galeria', () => api.admin.uploadGaleria(project.value!.id, files))
}

function onBuild(event: Event) {
  const [file] = pickFiles(event)
  if (!project.value || !file) return
  if (file.size > MAX_ZIP) {
    uploadError.build = 'Zip inválido: o máximo é 50 MB.'
    return
  }
  runUpload('build', () => api.admin.uploadBuild(project.value!.id, file))
}

function removeCapa() {
  if (project.value) runUpload('capa', () => api.admin.removeCapa(project.value!.id))
}

function removeGaleria(imagem: string) {
  if (project.value && confirm('Remover esta imagem da galeria?')) {
    runUpload('galeria', () => api.admin.removeGaleria(project.value!.id, imagem))
  }
}

const buildDate = computed(() => {
  const version = project.value?.build_atual?.split('/').pop()
  const stamp = Number(version?.split('-')[0])
  return stamp ? new Date(stamp).toLocaleString('pt-BR') : ''
})
</script>

<template>
  <RouterLink :to="{ name: 'admin' }" class="back muted">← Projetos</RouterLink>
  <h1>{{ isNew ? 'Novo projeto' : form.titulo || 'Editar projeto' }}</h1>

  <p v-if="message" class="message" role="status">{{ message }}</p>

  <div class="layout">
    <form class="panel form" novalidate @submit.prevent="save">
      <!-- RF-14 -->
      <fieldset class="field">
        <legend class="label">Tipo</legend>
        <div class="tipo">
          <label :class="{ on: form.tipo === 'site' }">
            <input v-model="form.tipo" type="radio" value="site" />
            <strong>Site</strong>
            <span class="hint">Roda em {slug}.arerorero.com a partir de um build .zip</span>
          </label>
          <label :class="{ on: form.tipo === 'vitrine' }">
            <input v-model="form.tipo" type="radio" value="vitrine" />
            <strong>Vitrine</strong>
            <span class="hint">Só a página, com links de baixar, GitHub ou loja</span>
          </label>
        </div>
        <p v-if="errors.tipo" class="error">{{ errors.tipo }}</p>
      </fieldset>

      <div class="field">
        <label for="titulo">Título</label>
        <input id="titulo" v-model="form.titulo" class="input" maxlength="120" required />
        <p v-if="errors.titulo" class="error">{{ errors.titulo }}</p>
      </div>

      <div class="field">
        <label for="slug">Slug</label>
        <div class="slug-input">
          <span class="muted">arerorero.com/</span>
          <input id="slug" v-model="form.slug" class="input" maxlength="63" required @input="slugTouched = true" />
        </div>
        <p v-if="errors.slug || slugError" class="error">{{ errors.slug || slugError }}</p>
        <p v-else class="hint">Letras minúsculas, números e hífen.</p>
      </div>

      <div class="field">
        <label for="resumo">Resumo</label>
        <input id="resumo" v-model="form.resumo" class="input" maxlength="240" />
        <p v-if="errors.resumo" class="error">{{ errors.resumo }}</p>
        <p v-else class="hint">Aparece no card da lista.</p>
      </div>

      <div class="field">
        <label for="descricao">Descrição</label>
        <textarea id="descricao" v-model="form.descricao" class="textarea" />
        <p v-if="errors.descricao" class="error">{{ errors.descricao }}</p>
        <p v-else class="hint">Corpo da página do projeto. Deixe uma linha em branco entre parágrafos.</p>
      </div>

      <!-- RF-24: versão em inglês. Campo vazio mostra o texto em português no site em EN. -->
      <fieldset class="field english">
        <legend class="label">Inglês (opcional)</legend>
        <p class="hint">Aparece quando o visitante escolhe EN. O que ficar vazio usa o texto em português.</p>
        <div class="field">
          <label for="titulo_en">Título em inglês</label>
          <input id="titulo_en" v-model="form.titulo_en" class="input" maxlength="120" lang="en" />
          <p v-if="errors.titulo_en" class="error">{{ errors.titulo_en }}</p>
        </div>
        <div class="field">
          <label for="resumo_en">Resumo em inglês</label>
          <input id="resumo_en" v-model="form.resumo_en" class="input" maxlength="240" lang="en" />
          <p v-if="errors.resumo_en" class="error">{{ errors.resumo_en }}</p>
        </div>
        <div class="field">
          <label for="descricao_en">Descrição em inglês</label>
          <textarea id="descricao_en" v-model="form.descricao_en" class="textarea" lang="en" />
          <p v-if="errors.descricao_en" class="error">{{ errors.descricao_en }}</p>
        </div>
      </fieldset>

      <div class="field">
        <label for="tecnologias">Tecnologias</label>
        <input id="tecnologias" v-model="form.tecnologias" class="input" placeholder="Vue, Vite, TypeScript" />
        <p class="hint">Separe por vírgula.</p>
      </div>

      <!-- RF-07 / RF-14: links só em vitrine -->
      <fieldset v-if="form.tipo === 'vitrine'" class="field links">
        <legend class="label">Links (opcionais)</legend>
        <label v-for="key in ['download', 'github', 'loja'] as const" :key="key" class="link-row">
          <span>{{ { download: 'Baixar', github: 'GitHub', loja: 'Loja' }[key] }}</span>
          <input v-model="form.links[key]" class="input" type="url" placeholder="https://" />
          <span v-if="errors[`links.${key}`]" class="error">{{ errors[`links.${key}`] }}</span>
        </label>
      </fieldset>

      <div class="field">
        <span class="label">Estado</span>
        <EstadoToggle v-model="form.estado" />
      </div>

      <div class="form-actions">
        <button class="btn" type="submit" :disabled="saving">
          {{ saving ? 'Salvando…' : isNew ? 'Criar projeto' : 'Salvar alterações' }}
        </button>
        <button v-if="!isNew" class="btn btn-danger" type="button" @click="remove">Excluir projeto</button>
      </div>
    </form>

    <aside class="side">
      <p v-if="isNew" class="panel muted">Crie o projeto primeiro. Depois dá para enviar a capa, a galeria e o build.</p>

      <template v-else-if="project">
        <!-- RF-17: build só para tipo Site -->
        <section v-if="project.tipo === 'site'" class="panel upload">
          <h2>Build (.zip)</h2>
          <p v-if="project.build_atual" class="ok">
            Publicado em {{ buildDate }}.
            <a v-if="projectUrl" :href="projectUrl" target="_blank" rel="noopener">Abrir ↗</a>
          </p>
          <p v-else class="hint">Nenhum build publicado ainda.</p>
          <label class="btn btn-ghost file-btn" :class="{ disabled: uploading }">
            {{ uploading === 'build' ? 'Enviando…' : project.build_atual ? 'Enviar nova versão' : 'Enviar build' }}
            <input type="file" accept=".zip,application/zip" :disabled="!!uploading" @change="onBuild" />
          </label>
          <p class="hint">
            Rode <code>npm run build</code>, zipe o <strong>conteúdo</strong> da pasta <code>dist</code> (com o
            index.html na raiz) e envie. Máximo 50 MB.
          </p>
          <p v-if="uploadError.build" class="error" role="alert">{{ uploadError.build }}</p>
        </section>

        <!-- RF-16 -->
        <section class="panel upload">
          <h2>Capa</h2>
          <img v-if="project.capa" :src="project.capa" alt="Capa atual" class="capa" />
          <div class="row-btns">
            <label class="btn btn-ghost file-btn" :class="{ disabled: uploading }">
              {{ uploading === 'capa' ? 'Enviando…' : project.capa ? 'Trocar capa' : 'Enviar capa' }}
              <input type="file" :accept="IMAGE_TYPES" :disabled="!!uploading" @change="onCapa" />
            </label>
            <button v-if="project.capa" class="btn btn-danger btn-sm" type="button" :disabled="!!uploading" @click="removeCapa">
              Remover
            </button>
          </div>
          <p class="hint">PNG, JPG ou WebP, até 5 MB.</p>
          <p v-if="uploadError.capa" class="error" role="alert">{{ uploadError.capa }}</p>
        </section>

        <section class="panel upload">
          <h2>Galeria</h2>
          <div v-if="project.galeria.length" class="galeria">
            <figure v-for="img in project.galeria" :key="img">
              <img :src="img" alt="" />
              <button class="remove" type="button" aria-label="Remover imagem" :disabled="!!uploading" @click="removeGaleria(img)">
                ×
              </button>
            </figure>
          </div>
          <label class="btn btn-ghost file-btn" :class="{ disabled: uploading }">
            {{ uploading === 'galeria' ? 'Enviando…' : 'Adicionar imagens' }}
            <input type="file" :accept="IMAGE_TYPES" multiple :disabled="!!uploading" @change="onGaleria" />
          </label>
          <p class="hint">PNG, JPG ou WebP, até 5 MB cada.</p>
          <p v-if="uploadError.galeria" class="error" role="alert">{{ uploadError.galeria }}</p>
        </section>
      </template>
    </aside>
  </div>
</template>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: 12px;
  text-decoration: none;
  font-size: 15px;
}
h1 {
  font-size: 28px;
  margin-bottom: 20px;
}
h2 {
  font-size: 18px;
}
.message {
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid rgba(212, 175, 55, 0.4);
  color: var(--gold);
  margin: 0 0 20px;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 24px;
  align-items: start;
}
@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
.form {
  display: grid;
  gap: 20px;
}
fieldset {
  border: none;
  padding: 0;
  margin: 0;
}
legend {
  margin-bottom: 6px;
}
.tipo {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
@media (max-width: 520px) {
  .tipo {
    grid-template-columns: 1fr;
  }
}
.tipo label {
  display: grid;
  gap: 2px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
}
.tipo label.on {
  border-color: var(--action);
  background: rgba(158, 27, 63, 0.1);
}
.tipo input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.tipo label:has(input:focus-visible) {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}
.slug-input {
  display: flex;
  align-items: center;
  gap: 6px;
}
.slug-input span {
  font-size: 15px;
  white-space: nowrap;
}
.links {
  display: grid;
  gap: 10px;
}
.english {
  display: grid;
  gap: 14px;
  padding: 16px;
  border: 1px dashed var(--border);
  border-radius: 8px;
}
.english legend {
  padding: 0 6px;
}
.english .hint {
  margin: -6px 0 0;
}
.link-row {
  display: grid;
  grid-template-columns: 70px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
}
.link-row .error {
  grid-column: 2;
}
.form-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}
.side {
  display: grid;
  gap: 16px;
}
.upload {
  display: grid;
  gap: 12px;
}
.ok {
  margin: 0;
  color: var(--text);
  font-size: 15px;
}
.ok a {
  color: var(--gold);
}
.file-btn {
  position: relative;
  overflow: hidden;
  width: fit-content;
}
.file-btn input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.file-btn.disabled {
  opacity: 0.55;
  pointer-events: none;
}
.row-btns {
  display: flex;
  gap: 8px;
  align-items: center;
}
.capa {
  border-radius: 8px;
  border: 1px solid var(--border);
  aspect-ratio: 16 / 9;
  object-fit: cover;
  width: 100%;
}
.galeria {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.galeria figure {
  position: relative;
  margin: 0;
  aspect-ratio: 1;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid var(--border);
}
.galeria img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.remove {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  background: rgba(13, 11, 18, 0.85);
  color: var(--text);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}
.remove:hover {
  background: var(--action);
}
.hint code,
.hint strong {
  color: var(--text);
}
</style>
