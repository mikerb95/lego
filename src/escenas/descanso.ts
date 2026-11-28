import type { Renderizador } from '../tipos'
import { conAcento, h, ladrillo, raiz, reloj } from './portada'

/** Descanso: cuenta regresiva grande y la hora de regreso. Arranca al llegar. */
const descanso: Renderizador<'descanso'> = (escena, ctx) => {
  const el = raiz('descanso', { propia: true, oscura: true })
  const total = Math.max(1, escena.datos.minutos * 60)

  const cuenta = h('b', 'tl-descanso-cuenta', [reloj(total)])
  const vuelta = h('p', 'tl-descanso-vuelta', [`${escena.datos.minutos} minutos`])
  const torre = h('div', 'tl-descanso-torre', [
    ladrillo('clay', 2),
    ladrillo('forest', 4),
    ladrillo('deep', 4),
  ], { 'aria-hidden': 'true' })

  el.append(
    h('p', 'tl-kicker', [escena.kicker]),
    h('div', 'tl-descanso-cuerpo', [
      h('h2', 'tl-titulo', conAcento(escena.titulo)),
      cuenta,
      vuelta,
    ]),
    torre,
  )

  let fin = 0
  let timer = 0
  const pintar = () => {
    const queda = (fin - Date.now()) / 1000
    cuenta.textContent = reloj(queda)
    el.classList.toggle('fin', queda <= 0)
    if (queda <= 0) {
      window.clearInterval(timer)
      vuelta.textContent = 'Retomamos'
    }
  }

  return {
    el,
    paso: () => {
      if (fin) return
      requestAnimationFrame(() => el.classList.add('llego'))
      if (ctx.presentador) return // miniatura del presentador: sin reloj
      fin = Date.now() + total * 1000
      const hora = new Date(fin).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
      vuelta.textContent = `Volvemos a las ${hora}`
      timer = window.setInterval(pintar, 250)
      pintar()
    },
    salir: () => window.clearInterval(timer),
  }
}

export default descanso
