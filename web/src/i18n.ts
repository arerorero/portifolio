// Idiomas do site público (bíblia: RF-23, RF-24, seção 10.5). O painel /pippo fica só em português.
import { ref, watch } from 'vue'

export type Locale = 'pt' | 'en'

const messages = {
  pt: {
    'nav.home': 'Início',
    'nav.projects': 'Projetos',
    'lang.label': 'Idioma',

    'home.title': 'Olá, me chamo',
    'home.intro':
      'Crio sites e ferramentas para a web, besteiras inúteis, temas de ícones para o vscode e até projetos de jogos. Aqui ficam os projetos que já saíram da cripta: alguns rodam de verdade, outros ainda estão selados.',
    'home.cta': 'Ver projetos',
    'home.scroll': 'Ir para os projetos',
    'home.projects': 'Projetos',
    'home.unlocked': 'desbloqueados',
    'home.unlockedAria': '{ativos} de {total} projetos desbloqueados',
    'home.empty': 'A cripta ainda está vazia. Os primeiros projetos chegam em breve.',
    'home.loadError': 'Não foi possível carregar os projetos agora.',

    'card.sealed': 'Selado',
    'card.site': 'Site',
    'card.coverAlt': 'Capa de {titulo}',

    'project.back': '← Todos os projetos',
    'project.open': 'Abrir projeto ↗',
    'project.about': 'Sobre',
    'project.noDescription': 'Sem descrição por enquanto.',
    'project.tech': 'Tecnologias',
    'project.gallery': 'Galeria',
    'project.imageAlt': 'Imagem de {titulo}',
    'project.zoomed': 'Imagem ampliada',
    'project.close': 'Fechar',
    'project.link.github': 'GitHub',
    'project.link.download': 'Baixar',
    'project.link.loja': 'Loja',
    'project.errorTitle': 'Algo deu errado',
    'project.errorMessage': 'Não foi possível carregar este projeto agora. Tente de novo daqui a pouco.',

    'sealed.title': 'Projeto selado',
    'sealed.message': 'Este projeto está selado. Volte mais tarde.',
    'notFound.message': 'Nada vive neste endereço. Talvez nunca tenha vivido.',
    'message.back': 'Voltar ao portfólio',
  },
  en: {
    'nav.home': 'Home',
    'nav.projects': 'Projects',
    'lang.label': 'Language',

    'home.title': "Hi, I'm",
    'home.intro':
      'I build websites and tools for the web, useless nonsense, icon themes for VS Code and even game projects. Here are the projects that have already left the crypt: some actually run, others are still sealed.',
    'home.cta': 'See projects',
    'home.scroll': 'Go to the projects',
    'home.projects': 'Projects',
    'home.unlocked': 'unlocked',
    'home.unlockedAria': '{ativos} of {total} projects unlocked',
    'home.empty': 'The crypt is still empty. The first projects are coming soon.',
    'home.loadError': "Couldn't load the projects right now.",

    'card.sealed': 'Sealed',
    'card.site': 'Site',
    'card.coverAlt': 'Cover of {titulo}',

    'project.back': '← All projects',
    'project.open': 'Open project ↗',
    'project.about': 'About',
    'project.noDescription': 'No description yet.',
    'project.tech': 'Technologies',
    'project.gallery': 'Gallery',
    'project.imageAlt': 'Image of {titulo}',
    'project.zoomed': 'Enlarged image',
    'project.close': 'Close',
    'project.link.github': 'GitHub',
    'project.link.download': 'Download',
    'project.link.loja': 'Store',
    'project.errorTitle': 'Something went wrong',
    'project.errorMessage': "Couldn't load this project right now. Try again in a moment.",

    'sealed.title': 'Sealed project',
    'sealed.message': 'This project is sealed. Come back later.',
    'notFound.message': 'Nothing lives at this address. Maybe nothing ever did.',
    'message.back': 'Back to the portfolio',
  },
} satisfies Record<Locale, Record<string, string>>

export type MessageKey = keyof (typeof messages)['pt']

const STORAGE_KEY = 'lang'

function detect(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'pt' || saved === 'en') return saved
  } catch {
    // Navegação privada ou armazenamento bloqueado: segue o navegador.
  }
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en'
}

export const locale = ref<Locale>(detect())

watch(
  locale,
  (value) => {
    document.documentElement.lang = value === 'pt' ? 'pt-BR' : 'en'
  },
  { immediate: true },
)

export function setLocale(value: Locale) {
  locale.value = value
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Sem armazenamento a escolha vale só até fechar a aba.
  }
}

/** Texto fixo no idioma atual. `{nome}` é trocado pelos valores em `vars`. */
export function t(key: MessageKey, vars: Record<string, string | number> = {}): string {
  return messages[locale.value][key].replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ''))
}

type Bilingual = { titulo: string; titulo_en?: string; resumo?: string; resumo_en?: string; descricao?: string; descricao_en?: string }

/** RF-24: em inglês usa o campo *_en; se estiver vazio, cai no português. */
export function localized<T extends Bilingual>(project: T, field: 'titulo' | 'resumo' | 'descricao'): string {
  const pt = project[field] ?? ''
  if (locale.value === 'pt') return pt
  const en = project[`${field}_en` as const]
  return en && en.trim() ? en : pt
}
