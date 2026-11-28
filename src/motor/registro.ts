/**
 * Registro de renderizadores y montaje de una escena.
 *
 * Cada src/escenas/<tipo>.ts exporta por defecto un Renderizador<'<tipo>'>.
 * Si falta uno (o falla al renderizar), se muestra un marcador
 * "escena <tipo> pendiente" para que el resto del taller siga funcionando.
 *
 * Estructura que monta el motor (ver base.css):
 *   <section class="tl-escena tl-esc-<tipo>" data-escena data-tipo data-paso>
 *     <header class="tl-cabecera"> .tl-kicker + .tl-titulo </header>
 *     <div class="tl-cuerpo"> vista.el </div>
 *   </section>
 * Con la clase "tl-propia" en vista.el no hay cabecera: vista.el ocupa toda
 * la escena. Con "oscura" en vista.el, la escena entera pasa a fondo tinta.
 */
import type { Contexto, Escena, Renderizador, VistaEscena } from '../tipos'
import { el, pasosDe } from './comun'

const modulos = import.meta.glob<{ default?: Renderizador<any> }>('../escenas/*.ts', { eager: true })

const renderizadores = new Map<string, Renderizador<any>>()
for (const [ruta, m] of Object.entries(modulos)) {
  const tipo = /([^/]+)\.ts$/.exec(ruta)?.[1]
  if (tipo && typeof m.default === 'function') renderizadores.set(tipo, m.default)
}

export const tiposRegistrados = () => [...renderizadores.keys()].sort()
export const hayRenderizador = (tipo: string) => renderizadores.has(tipo)

/** Colores de bloque para el punto del kicker (se alternan por bloque). */
const COLORES_BLOQUE = ['var(--c-forest)', 'var(--c-deep)', 'var(--c-clay)', 'var(--c-aqua)']

function marcador(escena: Escena, tipo: string, error?: unknown): VistaEscena {
  const raiz = el('div', 'tl-pendiente')
  const ficha = el('span', 'tk t2 tl-pendiente-ficha', `escena ${tipo} pendiente`)
  const detalle = el('p', 'tl-nota', error ? `Falló al renderizar: ${String((error as Error)?.message ?? error)}` : `Falta src/escenas/${tipo}.ts`)
  const n = pasosDe(escena)
  const puntos = el('div', 'tl-pendiente-pasos')
  for (let k = 1; k <= n; k++) puntos.append(el('span', 'tk', `paso ${k}`))
  raiz.append(ficha, detalle, puntos)
  return {
    el: raiz,
    paso(p) {
      ;[...puntos.children].forEach((x, k) => x.classList.toggle('t1', k < p))
    },
  }
}

export interface Montada {
  el: HTMLElement
  escena: Escena
  /** Lleva la escena al paso n. Con animar=false los cambios son instantáneos. */
  paso(n: number, animar?: boolean): void
  salir(): void
}

export function montarEscena(escena: Escena, ctx: Contexto): Montada {
  const tipo = escena.datos?.tipo ?? 'desconocido'
  const sec = el('section', `tl-escena tl-esc-${tipo}`)
  sec.dataset.escena = escena.id
  sec.dataset.tipo = tipo
  sec.dataset.paso = '0'
  const nb = ctx.taller.bloques.findIndex((b) => b.id === escena.bloque)
  if (nb >= 0) sec.style.setProperty('--bloque', COLORES_BLOQUE[nb % COLORES_BLOQUE.length]!)

  let vista: VistaEscena
  const r = renderizadores.get(tipo)
  try {
    vista = r ? r(escena as any, ctx) : marcador(escena, tipo)
    if (!(vista?.el instanceof HTMLElement)) throw new Error('el renderizador no devolvió un elemento')
  } catch (e) {
    console.error(`[motor] escena ${escena.id} (${tipo})`, e)
    vista = marcador(escena, tipo, e)
  }

  if (vista.el.classList.contains('oscura')) sec.classList.add('oscura')
  if (vista.el.classList.contains('tl-propia')) {
    sec.classList.add('propia')
    sec.append(vista.el)
  } else {
    const cab = el('header', 'tl-cabecera')
    cab.append(el('div', 'tl-kicker', escena.kicker), el('h2', 'tl-titulo', escena.titulo))
    const cuerpo = el('div', 'tl-cuerpo')
    cuerpo.append(vista.el)
    sec.append(cab, cuerpo)
  }

  const total = pasosDe(escena)
  return {
    el: sec,
    escena,
    paso(n, animar = true) {
      n = Math.max(0, Math.min(total, n))
      sec.classList.toggle('quieta', !animar)
      for (const x of sec.querySelectorAll<HTMLElement>('[data-paso]')) {
        x.classList.toggle('tl-pend', Number(x.dataset.paso) > n)
      }
      sec.dataset.paso = String(n)
      try {
        vista.paso?.(n)
      } catch (e) {
        console.error(`[motor] paso ${n} de ${escena.id}`, e)
      }
      if (!animar) requestAnimationFrame(() => requestAnimationFrame(() => sec.classList.remove('quieta')))
    },
    salir() {
      try {
        vista.salir?.()
      } catch (e) {
        console.error(`[motor] salir de ${escena.id}`, e)
      }
    },
  }
}
