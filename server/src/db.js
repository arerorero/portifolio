import fs from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { paths } from './config.js'

fs.mkdirSync(paths.uploads, { recursive: true })
fs.mkdirSync(paths.builds, { recursive: true })
fs.mkdirSync(paths.tmp, { recursive: true })

export const db = new DatabaseSync(paths.db)

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS projects (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    slug           TEXT    NOT NULL UNIQUE,
    titulo         TEXT    NOT NULL,
    resumo         TEXT    NOT NULL DEFAULT '',
    descricao      TEXT    NOT NULL DEFAULT '',
    tipo           TEXT    NOT NULL CHECK (tipo IN ('site', 'vitrine')),
    estado         TEXT    NOT NULL DEFAULT 'selado' CHECK (estado IN ('ativo', 'selado')),
    capa           TEXT,
    galeria        TEXT    NOT NULL DEFAULT '[]',
    tecnologias    TEXT    NOT NULL DEFAULT '[]',
    links          TEXT    NOT NULL DEFAULT '{}',
    build_atual    TEXT,
    build_anterior TEXT,
    criado_em      TEXT    NOT NULL,
    atualizado_em  TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin (
    id         INTEGER PRIMARY KEY CHECK (id = 1),
    usuario    TEXT NOT NULL,
    senha_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    expira_em  TEXT NOT NULL
  );
`)

// Migrações: colunas adicionadas depois da primeira versão do banco.
const projectColumns = new Set(db.prepare('PRAGMA table_info(projects)').all().map((c) => c.name))
for (const column of ['titulo_en', 'resumo_en', 'descricao_en']) {
  // RF-24 (bíblia v0.4)
  if (!projectColumns.has(column)) db.exec(`ALTER TABLE projects ADD COLUMN ${column} TEXT NOT NULL DEFAULT ''`)
}

export const now = () => new Date().toISOString()
