import type { Renderizador } from '../tipos'
import { conAcento, h, raiz, reloj } from './portada'

const R = 46
const CIRC = 2 * Math.PI * R

/** Reto en equipos: consigna y criterios a la izquierda, cronómetro grande a la derecha.
 *  El cronómetro arranca al llegar a la escena; un clic sobre él lo pausa o lo reanuda. */
const reto: Renderizador<'reto'> = (escena, ctx) => {
  const el = raiz('reto')
  const { consigna, minutos, criterios, pista } = escena.datos
  const total = Math.max(1, minutos * 60)

  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 100 100')
  svg.setAttribute('aria-hidden', 'true')
  const fondo = document.createElementNS(ns, 'circle')
  const arco = document.createElementNS(ns, 'circle')
  for (const c of [fondo, arco]) {
    c.setAttribute('cx', '50'); c.setAttribute('cy', '50'); c.setAttribute('r', String(R))
  }
  fondo.setAttribute('class', 'fondo')
  arco.setAttribute('class', 'arco')
  arco.setAttribute('stroke-dasharray', `${CIRC} ${CIRC}`)
  svg.append(fondo, arco)

  const cifra = h('b', 'tl-reto-cifra', [reloj(total)])
  const estado = h('span', 'tl-reto-estado', [`${minutos} minutos`])
  const crono = h('button', 'tl-reto-crono', [svg, h('span', 'tl-reto-centro', [cifra, estado])], {
    type: 'button',
    'aria-label': 'Cronómetro del reto: pausar o reanudar',
  })

  el.append(
    h('div', 'tl-reto-cuerpo', [
      h('div', 'tl-reto-texto', [
        h('p', 'tl-reto-consigna', conAcento(consigna)),
        h('div', 'tl-tarjeta tl-reto-criterios', [
          h('h3', '', ['Lo logran si']),
          h('ol', '', criterios.map((c, i) => {
            const li = h('li', '', [c])
            li.style.setProperty('--i', String(i))
            return li
          })),
        ]),
        pista ? h('p', 'tl-reto-pista', [h('span', 'tk t2', ['Pista']), pista]) : null,
      ]),
      crono,
    ]),
  )

  let inicio = 0
  let gastado = 0 // ms acumulados antes de la última pausa
  let corriendo = false
  let raf = 0

  const pintar = () => {
    const ms = gastado + (corriendo ? performance.now() - inicio : 0)
    const queda = total - ms / 1000
    cifra.textContent = reloj(queda)
    arco.style.strokeDashoffset = String(CIRC * Math.min(1, Math.max(0, 1 - queda / total)))
    const fin = queda <= 0
    el.classList.toggle('poco', !fin && queda <= 60)
    el.classList.toggle('fin', fin)
    if (fin) {
      estado.textContent = 'Tiempo'
      corriendo = false
      return
    }
    estado.textContent = corriendo ? 'en marcha' : ms > 0 ? 'en pausa' : `${minutos} minutos`
    if (corriendo) raf = requestAnimationFrame(pintar)
  }
  const arrancar = () => {
    if (corriendo || el.classList.contains('fin')) return
    corriendo = true
    inicio = performance.now()
    raf = requestAnimationFrame(pintar)
  }
  const pausar = () => {
    if (!corriendo) return
    gastado += performance.now() - inicio
    corriendo = false
    cancelAnimationFrame(raf)
    pintar()
  }

  crono.addEventListener('click', (e) => {
    e.stopPropagation() // que el clic no avance la escena
    if (corriendo) pausar()
    else arrancar()
  })
  crono.addEventListener('keydown', (e) => e.stopPropagation())

  let llego = false
  return {
    el,
    paso: () => {
      if (llego) return
      llego = true
      requestAnimationFrame(() => el.classList.add('llego'))
      if (!ctx.presentador) arrancar() // en la miniatura del presentador no corre
    },
    salir: () => {
      cancelAnimationFrame(raf)
      corriendo = false
    },
  }
}

export default reto
