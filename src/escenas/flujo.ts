import type { Renderizador } from '../tipos'
import { h, raiz } from './portada'

/** Cadena de nodos: cada paso enciende el siguiente y llena el conector que llega a él. */
const flujo: Renderizador<'flujo'> = (escena) => {
  const el = raiz('flujo')
  const { nodos } = escena.datos

  const cadena = h('div', 'tl-flujo-cadena')
  cadena.style.setProperty('--n', String(nodos.length))
  const piezas: HTMLElement[] = []
  const conectores: HTMLElement[] = []

  nodos.forEach((nodo, i) => {
    if (i > 0) {
      const con = h('div', 'tl-flujo-con', [h('i'), h('b')], { 'aria-hidden': 'true' })
      conectores.push(con)
      cadena.append(con)
    }
    const pieza = h('article', 'tl-flujo-nodo', [
      h('div', 'tl-flujo-disco', [nodo.icono ?? String(i + 1)]),
      h('h3', '', [nodo.titulo]),
      h('p', '', [nodo.texto]),
    ])
    piezas.push(pieza)
    cadena.append(pieza)
  })
  if (nodos.length > 4) el.classList.add('densa')

  el.append(h('div', 'tl-flujo-cuerpo', [cadena]))

  const paso = (n: number) => {
    piezas.forEach((p, i) => {
      p.classList.toggle('on', i < n)
      p.classList.toggle('ultimo', i === n - 1)
    })
    // El conector i va del nodo i al i+1: se llena cuando el i+1 está encendido.
    conectores.forEach((c, i) => c.classList.toggle('on', i + 1 < n))
  }
  return { el, paso }
}

export default flujo
