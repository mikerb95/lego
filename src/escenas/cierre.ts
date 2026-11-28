import type { Renderizador } from '../tipos'
import { conAcento, h, raiz, revelar } from './portada'

/** Cierre: una idea para llevarse por paso; con la última aparece lo que sigue. */
const cierre: Renderizador<'cierre'> = (escena) => {
  const el = raiz('cierre')
  const { ideas, siguiente } = escena.datos

  const items = ideas.map((idea, i) =>
    h('li', 'tl-cierre-idea tl-rev', [
      h('span', 'tl-cierre-n', [String(i + 1)]),
      h('h3', '', [idea.titulo]),
      h('p', '', [idea.texto]),
    ]),
  )
  const lista = h('ol', 'tl-cierre-ideas', items)
  if (ideas.length > 4) el.classList.add('densa')
  if (ideas.length === 1) el.classList.add('una')

  const sig = siguiente
    ? h('div', 'tl-cierre-sig tl-rev', [h('span', 'tk t1', ['Lo que sigue']), h('p', '', conAcento(siguiente))])
    : null

  el.append(h('div', 'tl-cierre-cuerpo', [lista, sig]))

  return {
    el,
    paso: (n) => {
      revelar(items, n)
      sig?.classList.toggle('visto', n >= ideas.length)
    },
  }
}

export default cierre
