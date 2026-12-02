import type { AdminProject, Estado, Meta, ProjectInput, ProjectList, PublicProject } from './types'

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public field?: string,
  ) {
    super(message)
  }
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  const init: RequestInit = { method, credentials: 'same-origin', headers: {} }
  if (body instanceof FormData) {
    init.body = body
  } else if (body !== undefined) {
    init.body = JSON.stringify(body)
    ;(init.headers as Record<string, string>)['content-type'] = 'application/json'
  }
  const res = await fetch(url, init)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.error ?? 'Algo deu errado.', res.status, data.field)
  return data as T
}

const files = (field: string, list: File[] | FileList) => {
  const form = new FormData()
  for (const file of Array.from(list)) form.append(field, file)
  return form
}

export const api = {
  meta: () => request<Meta>('GET', '/api/meta'),
  projects: () => request<ProjectList>('GET', '/api/projects'),
  project: (slug: string) => request<PublicProject>('GET', `/api/projects/${encodeURIComponent(slug)}`),

  login: (usuario: string, senha: string) => request<{ ok: true }>('POST', '/api/auth/login', { usuario, senha }),
  logout: () => request<{ ok: true }>('POST', '/api/auth/logout'),
  me: () => request<{ ok: true }>('GET', '/api/auth/me'),

  admin: {
    list: () => request<{ projects: AdminProject[] }>('GET', '/api/admin/projects'),
    get: (id: number) => request<AdminProject>('GET', `/api/admin/projects/${id}`),
    create: (input: ProjectInput) => request<AdminProject>('POST', '/api/admin/projects', input),
    update: (id: number, input: ProjectInput) => request<AdminProject>('PUT', `/api/admin/projects/${id}`, input),
    setEstado: (id: number, estado: Estado) =>
      request<AdminProject>('PATCH', `/api/admin/projects/${id}/estado`, { estado }),
    remove: (id: number) => request<{ ok: true }>('DELETE', `/api/admin/projects/${id}`),
    uploadCapa: (id: number, file: File) => request<AdminProject>('PUT', `/api/admin/projects/${id}/capa`, files('capa', [file])),
    removeCapa: (id: number) => request<AdminProject>('DELETE', `/api/admin/projects/${id}/capa`),
    uploadGaleria: (id: number, list: FileList | File[]) =>
      request<AdminProject>('POST', `/api/admin/projects/${id}/galeria`, files('galeria', list)),
    removeGaleria: (id: number, imagem: string) =>
      request<AdminProject>('DELETE', `/api/admin/projects/${id}/galeria`, { imagem }),
    uploadBuild: (id: number, file: File) =>
      request<AdminProject>('POST', `/api/admin/projects/${id}/build`, files('build', [file])),
  },
}
