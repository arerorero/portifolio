export type Tipo = 'site' | 'vitrine'
export type Estado = 'ativo' | 'selado'

export interface Links {
  github?: string
  download?: string
  loja?: string
}

/** Card da lista pública (GET /api/projects). */
export interface ProjectCard {
  slug: string
  titulo: string
  resumo: string
  titulo_en: string
  resumo_en: string
  tipo: Tipo
  estado: Estado
  capa: string | null
  tecnologias: string[]
  links: Links
  url: string | null
}

export interface ProjectList {
  ativos: number
  total: number
  projects: ProjectCard[]
}

/** Página pública do projeto (GET /api/projects/:slug). */
export type PublicProject =
  | (ProjectCard & { descricao: string; descricao_en: string; galeria: string[] })
  | { slug: string; titulo: string; titulo_en: string; estado: 'selado' }

/** Projeto completo, como o painel vê. */
export interface AdminProject {
  id: number
  slug: string
  titulo: string
  resumo: string
  descricao: string
  titulo_en: string
  resumo_en: string
  descricao_en: string
  tipo: Tipo
  estado: Estado
  capa: string | null
  galeria: string[]
  tecnologias: string[]
  links: Links
  build_atual: string | null
  build_anterior: string | null
  criado_em: string
  atualizado_em: string
}

export interface ProjectInput {
  slug: string
  titulo: string
  resumo: string
  descricao: string
  titulo_en: string
  resumo_en: string
  descricao_en: string
  tipo: Tipo
  estado: Estado
  tecnologias: string[]
  links: Links
}

export interface Meta {
  reservedSlugs: string[]
  projectUrlTemplate: string
}
