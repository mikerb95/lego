import type { Renderizador } from '../tipos'
import { conAcento, h, raiz } from './portada'

/** Pregunta a mano alzada. El paso 1 revela la correcta y su explicación. */
const voto: Renderizador<'voto'> = (escena) => {
  const el = raiz('voto')
  const { enunciado, opciones, correcta, explicacion } = escena.datos

  const filas = opciones.map((op, i) => {
    const fila = h('li', `tl-voto-op${op.id === correcta ? ' correcta' : ''}`, [
      h('span', 'tl-voto-letra', [op.id.toUpperCase()]),
      h('span', 'tl-voto-txt', [op.texto]),
      h('span', 'tl-voto-sello', [op.id === correcta ? 'Correcta' : ''], { 'aria-hidden': 'true' }),
    ])
    fila.style.setProperty('--i', String(i))
    return fila
  })
  if (opciones.length > 4) el.classList.add('densa')

  const exp = explicacion
    ? h('div', 'tl-voto-exp tl-rev', [h('i', 'tl-voto-pt'), h('p', '', conAcento(explicacion))])
    : null

  el.append(
        h('div', 'tl-voto-cuerpo', [
      h('p', 'tl-voto-enunciado', conAcento(enunciado)),
      h('ol', 'tl-voto-ops', filas),
      h('p', 'tl-voto-mano tl-nota', ['Levante la mano por su opción']),
      exp,
    ]),
  )
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('llego')))

  const paso = (n: number) => {
    const revelada = n >= 1 && correcta !== undefined
    el.classList.toggle('revelada', revelada)
    exp?.classList.toggle('on', n >= 1)
  }
  return { el, paso }
}

export default voto
