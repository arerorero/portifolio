// RF-25: na home, a rolagem "trava" na introdução ou no início da aba de projetos.
// - Rolar para baixo na introdução leva direto ao início dos projetos.
// - Rolar para cima no início dos projetos volta direto para a introdução.
// - Dentro da aba de projetos, a rolagem é livre (ela pode ter muitos cards).
// Vale para roda do mouse/trackpad, toque e teclado.
import { onMounted, onUnmounted, type Ref } from 'vue'

const HEADER = 61 // altura do cabeçalho fixo (60px + 1px de borda)
const LOCK_MS = 750 // tempo da animação; durante ele a rolagem extra é ignorada
const SWIPE_PX = 30 // distância mínima de um arrasto no celular
const EDGE = 2 // folga em px para "está no topo" / "está no início dos projetos"

export function useSectionLock(projects: Ref<HTMLElement | null>) {
  let animating = false
  let touchStartY = 0

  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /** Onde a página para ao chegar nos projetos. */
  const projectsY = () => (projects.value ? projects.value.getBoundingClientRect().top + window.scrollY - HEADER : 0)

  /**
   * Para onde a página deve ir ao rolar na direção dada, ou null se a rolagem é livre.
   * `distance` é quanto a rolagem andaria (para não passar do início dos projetos ao subir).
   */
  function target(direction: 1 | -1, distance = 0): number | null {
    const stop = projectsY()
    const y = window.scrollY
    // Se a introdução não cabe na tela (janela muito baixa), não trava: senão parte dela ficaria inalcançável.
    if (stop > window.innerHeight - HEADER + 4) return null

    if (direction > 0 && y < stop - EDGE) return stop
    if (direction < 0) {
      if (y > EDGE && y <= stop + EDGE) return 0
      // Subindo dentro dos projetos: para no início deles em vez de cair no meio do caminho.
      if (y > stop + EDGE && y - distance < stop) return stop
    }
    return null
  }

  function go(y: number) {
    animating = true
    window.scrollTo({ top: y, behavior: reduceMotion() ? 'auto' : 'smooth' })
    window.setTimeout(() => (animating = false), reduceMotion() ? 50 : LOCK_MS)
  }

  function onWheel(event: WheelEvent) {
    if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX) || event.deltaY === 0) return
    const to = target(event.deltaY > 0 ? 1 : -1, Math.abs(event.deltaY))
    if (animating) {
      // Absorve a inércia do trackpad enquanto a transição acontece.
      if (to !== null || window.scrollY < projectsY() + EDGE) event.preventDefault()
      return
    }
    if (to === null) return
    event.preventDefault()
    go(to)
  }

  function onTouchStart(event: TouchEvent) {
    touchStartY = event.touches[0].clientY
  }

  function onTouchMove(event: TouchEvent) {
    const dy = touchStartY - event.touches[0].clientY // positivo = rolar para baixo
    if (dy === 0) return
    const to = target(dy > 0 ? 1 : -1, Math.abs(dy))
    if (animating) {
      if (to !== null) event.preventDefault()
      return
    }
    if (to === null) return
    event.preventDefault()
    if (Math.abs(dy) >= SWIPE_PX) go(to)
  }

  const DOWN_KEYS = ['ArrowDown', 'PageDown']
  const UP_KEYS = ['ArrowUp', 'PageUp']

  function onKeyDown(event: KeyboardEvent) {
    const el = event.target as HTMLElement | null
    if (el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(el.tagName))) return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    let direction: 1 | -1 | 0 = 0
    if (DOWN_KEYS.includes(event.key) || (event.key === ' ' && !event.shiftKey)) direction = 1
    if (UP_KEYS.includes(event.key) || (event.key === ' ' && event.shiftKey)) direction = -1
    if (!direction) return
    const to = target(direction, window.innerHeight * 0.8)
    if (to === null) return
    event.preventDefault()
    if (!animating) go(to)
  }

  onMounted(() => {
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('keydown', onKeyDown)
  })

  onUnmounted(() => {
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('keydown', onKeyDown)
  })
}
