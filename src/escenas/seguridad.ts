import type { Renderizador } from '../tipos'
import { h, raiz, revelar } from './portada'

const ETIQUETA = { verde: 'Adelante', ambar: 'Con cuidado', rojo: 'Nunca' } as const

/** Reglas tipo semáforo: una por paso. El semáforo de la izquierda enciende la luz
 *  de la última regla revelada. */
const seguridad: Renderizador<'seguridad'> = (escena) => {
  const el = raiz('seguridad')
  const { reglas } = escena.datos

  const luces = {
    rojo: h('i', 'luz rojo'),
    ambar: h('i', 'luz ambar'),
    verde: h('i', 'luz verde'),
  }
  const semaforo = h('div', 'tl-seguridad-semaforo', [luces.rojo, luces.ambar, luces.verde], { 'aria-hidden': 'true' })

  const tarjetas = reglas.map((r) =>
    h('article', `tl-tarjeta tl-seguridad-regla tl-rev n-${r.nivel}`, [
      h('span', 'tl-seguridad-nivel', [h('i', 'tl-seguridad-pt'), ETIQUETA[r.nivel]]),
      h('h3', '', [r.titulo]),
      h('p', '', [r.texto]),
    ]),
  )
  const lista = h('div', 'tl-seguridad-reglas', tarjetas)
  lista.style.setProperty('--n', String(reglas.length))
  if (reglas.length >= 4) el.classList.add('densa')
  if (reglas.length >= 5) el.classList.add('muy')

  el.append(h('div', 'tl-seguridad-cuerpo', [semaforo, lista]))

  const paso = (n: number) => {
    revelar(tarjetas, n)
    tarjetas.forEach((t, i) => t.classList.toggle('ultima', i === n - 1))
    const actual = n > 0 ? reglas[Math.min(n, reglas.length) - 1].nivel : null
    for (const [nivel, luz] of Object.entries(luces)) luz.classList.toggle('on', nivel === actual)
  }
  return { el, paso }
}

export default seguridad
