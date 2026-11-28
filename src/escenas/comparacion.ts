import type { Renderizador } from '../tipos'
import { h, raiz } from './portada'

/** Dos columnas que se contrastan. Sin pasos: los ítems entran escalonados al llegar. */
const comparacion: Renderizador<'comparacion'> = (escena) => {
  const el = raiz('comparacion')
  const { izquierda, derecha } = escena.datos

  const columna = (lado: 'izq' | 'der', c: { titulo: string; items: string[] }, desfase: number) =>
    h('article', `tl-tarjeta tl-comparacion-col ${lado}`, [
      h('h3', '', [h('i', 'tl-comparacion-pt'), c.titulo]),
      h('ul', '', c.items.map((txt, i) => {
        const li = h('li', '', [h('span', 'tl-comparacion-marca', [lado === 'izq' ? '·' : '+']), txt])
        li.style.setProperty('--i', String(i + desfase))
        return li
      })),
    ])

  el.append(
        h('div', 'tl-comparacion-cuerpo', [
      columna('izq', izquierda, 0),
      h('div', 'tl-comparacion-flecha', ['→'], { 'aria-hidden': 'true' }),
      columna('der', derecha, Math.min(izquierda.items.length, 3)),
    ]),
  )
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('llego')))
  return { el }
}

export default comparacion
