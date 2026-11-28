import type { Renderizador } from '../tipos'
import { h, raiz } from './portada'

/** Agenda: los bloques del taller como una línea de tiempo proporcional a los minutos. */
const agenda: Renderizador<'agenda'> = (escena, ctx) => {
  const el = raiz('agenda')
  const bloques = ctx.taller.bloques
  const total = bloques.reduce((s, b) => s + b.minutos, 0) || 1
  const colores = ['deep', 'forest', 'clay', 'aqua']

  const riel = h('div', 'tl-agenda-riel', [], { 'aria-hidden': 'true' })
  const lista = h('ol', 'tl-agenda-lista')
  let acumulado = 0
  bloques.forEach((b, i) => {
    const color = colores[i % colores.length]
    const tramo = h('span', `tl-agenda-tramo c-${color}`)
    tramo.style.flexGrow = String(b.minutos)
    tramo.style.setProperty('--i', String(i))
    riel.append(tramo)

    const fila = h('li', `tl-agenda-fila c-${color}${b.id === escena.bloque ? ' actual' : ''}`, [
      h('span', 'tl-agenda-n', [String(i + 1).padStart(2, '0')]),
      h('span', 'tl-agenda-tit', [h('i', 'tl-agenda-pt'), b.titulo]),
      h('span', 'tl-agenda-desde tk', [`min ${acumulado}`]),
      h('b', 'tl-agenda-min', [`${b.minutos} min`]),
    ])
    fila.style.setProperty('--i', String(i))
    lista.append(fila)
    acumulado += b.minutos
  })

  el.append(
        h('div', 'tl-agenda-cuerpo', [
      riel,
      h('div', 'tl-agenda-escala', [h('span', '', ['0 min']), h('span', '', [`${total} min`])]),
      lista,
    ]),
  )
  if (bloques.length > 6) el.classList.add('densa')
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('llego')))
  return { el }
}

export default agenda
