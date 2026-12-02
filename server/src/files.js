import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import AdmZip from 'adm-zip'
import { config, paths } from './config.js'

export class UploadError extends Error {}

// Proteção contra zip bomb: soma dos tamanhos descompactados declarados no zip.
const MAX_EXTRACTED_BYTES = 300 * 1024 * 1024

const randomName = () => crypto.randomBytes(12).toString('hex')

/** true se `target` está dentro de `dir` (proteção contra path traversal / zip slip). */
export function isInside(dir, target) {
  const relative = path.relative(dir, target)
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative)
}

// ---------- Imagens (RF-16) ----------

function detectImageType(buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'png'
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg'
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp'
  }
  return null
}

/** Salva uma imagem do projeto e devolve o caminho público dela (/uploads/...). */
export function saveImage(projectId, buffer) {
  if (buffer.length > config.maxImageBytes) {
    throw new UploadError('Imagem grande demais: o máximo é 5 MB.')
  }
  const ext = detectImageType(buffer)
  if (!ext) throw new UploadError('Formato de imagem não aceito. Use PNG, JPG ou WebP.')
  const dir = path.join(paths.uploads, String(projectId))
  fs.mkdirSync(dir, { recursive: true })
  const name = `${randomName()}.${ext}`
  fs.writeFileSync(path.join(dir, name), buffer)
  return `/uploads/${projectId}/${name}`
}

/** Apaga uma imagem a partir do caminho público, se ela for mesmo uma imagem de upload. */
export function deleteImage(publicPath) {
  if (typeof publicPath !== 'string' || !publicPath.startsWith('/uploads/')) return
  const file = path.resolve(paths.uploads, publicPath.slice('/uploads/'.length))
  if (isInside(paths.uploads, file)) fs.rmSync(file, { force: true })
}

export function deleteProjectFiles(projectId) {
  fs.rmSync(path.join(paths.uploads, String(projectId)), { recursive: true, force: true })
  fs.rmSync(path.join(paths.builds, String(projectId)), { recursive: true, force: true })
}

// ---------- Builds (RF-17, RF-21, RF-22) ----------

/**
 * Valida o zip, extrai numa pasta temporária e só então move para a pasta de builds.
 * Devolve o caminho do build relativo a paths.builds. Nada no ar muda se der erro.
 */
export function publishBuild(projectId, zipBuffer) {
  if (zipBuffer.length > config.maxZipBytes) throw new UploadError('Zip inválido: o máximo é 50 MB.')

  let zip
  try {
    zip = new AdmZip(zipBuffer)
  } catch {
    throw new UploadError('Zip inválido: o arquivo não pôde ser aberto.')
  }
  const entries = zip.getEntries()

  const tmpDir = path.join(paths.tmp, `${projectId}-${randomName()}`)
  fs.mkdirSync(tmpDir, { recursive: true })

  try {
    let hasIndex = false
    let totalSize = 0
    for (const entry of entries) {
      totalSize += entry.header.size
      if (totalSize > MAX_EXTRACTED_BYTES) {
        throw new UploadError('Zip inválido: o conteúdo descompactado passa de 300 MB.')
      }
      const name = entry.entryName.replace(/\\/g, '/')
      const target = path.resolve(tmpDir, name)
      if (!isInside(tmpDir, target)) {
        throw new UploadError(`Zip inválido: o caminho "${entry.entryName}" sai da pasta do projeto.`)
      }
      if (name === 'index.html') hasIndex = true
    }
    if (!hasIndex) {
      throw new UploadError('Zip inválido: index.html não encontrado na raiz. Zipe o conteúdo da pasta dist, não a pasta.')
    }

    for (const entry of entries) {
      const target = path.resolve(tmpDir, entry.entryName.replace(/\\/g, '/'))
      if (entry.isDirectory) {
        fs.mkdirSync(target, { recursive: true })
      } else {
        fs.mkdirSync(path.dirname(target), { recursive: true })
        const data = entry.getData()
        if (data.length !== entry.header.size) {
          throw new UploadError(`Zip inválido: o arquivo "${entry.entryName}" está corrompido.`)
        }
        fs.writeFileSync(target, data)
      }
    }

    const projectDir = path.join(paths.builds, String(projectId))
    fs.mkdirSync(projectDir, { recursive: true })
    const version = `${Date.now()}-${randomName().slice(0, 6)}`
    fs.renameSync(tmpDir, path.join(projectDir, version))
    return `${projectId}/${version}`
  } catch (error) {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    throw error
  }
}

/** Mantém só o build atual e o anterior (RF-18) e apaga o resto. */
export function pruneBuilds(projectId, keep) {
  const projectDir = path.join(paths.builds, String(projectId))
  if (!fs.existsSync(projectDir)) return
  const keepNames = new Set(keep.filter(Boolean).map((p) => p.split('/').pop()))
  for (const name of fs.readdirSync(projectDir)) {
    if (!keepNames.has(name)) fs.rmSync(path.join(projectDir, name), { recursive: true, force: true })
  }
}

export function buildDir(buildPath) {
  const dir = path.resolve(paths.builds, buildPath)
  return isInside(paths.builds, dir) ? dir : null
}
