/**
 * Proyector (index.html): lienzo de 1600x900 escalado a la ventana, una
 * escena a la vez. Cada clic (flechas, PageDown, espacio o clicker) revela
 * el siguiente paso; sin pasos pendientes, pasa a la siguiente escena.
 * F = pantalla completa, P = abre la vista de presentador.
 * La posición vive en el hash (#escena/paso, escena desde 1) y se sincroniza
 * con el presentador por BroadcastChannel.
 */
import type { Contexto } from '../tipos'
import { canal, cargarTaller, direccionTecla, el, lienzoEscalado, mover, pasosDe } from './comun'
import { montarEscena, type Montada } from './registro'

const { taller, deprueba } = cargarTaller()
const ctx: Contexto = { taller, presentador: false }
const total = taller.escenas.length
if (deprueba) console.info('[motor] usando el taller de prueba (falta src/contenido/taller.ts)')

const app = document.getElementById('app')!
app.className = 'tl-proyector'
const lienzo = lienzoEscalado(app)
lienzo.dataset.lienzo = ''
const escenario = el('div', 'tl-escenario')
const progreso = el('div', 'tl-progreso')
progreso.setAttribute('aria-hidden', 'true')
lienzo.append(escenario, progreso)

// Un segmento por bloque, proporcional a sus minutos.
const segmentos = new Map<string, HTMLElement>()
for (const b of taller.bloques) {
  const s = el('span')
  s.style.setProperty('--m', String(Math.max(1, b.minutos)))
  s.append(el('i'))
  progreso.append(s)
  segmentos.set(b.id, s)
}

let i = -1
let paso = 0
let actual: Montada | null = null

const pintarProgreso = () => {
  const e = taller.escenas[i]!
  for (const b of taller.bloques) {
    const hechas = taller.escenas.reduce((a, x, k) => {
      if (x.bloque !== b.id) return a
      if (k < i) return a + x.minutos
      if (k === i) return a + x.minutos * (pasosDe(x) ? paso / pasosDe(x) : 1)
      return a
    }, 0)
    segmentos.get(b.id)?.style.setProperty('--p', String(b.minutos ? Math.min(1, hechas / b.minutos) : 0))
  }
  lienzo.classList.toggle('oscuro', !!actual?.el.classList.contains('oscura'))
  document.title = `${i + 1}/${total} · ${e.titulo}`
}

const avisar = canal((m) => {
  if (m.tipo === 'ir') ir(m.i, m.paso, false)
  else if (m.tipo === 'hola') avisar({ tipo: 'ir', i, paso })
})

function ir(k: number, p: number, local = true) {
  k = Math.max(0, Math.min(total - 1, k))
  const e = taller.escenas[k]!
  p = Math.max(0, Math.min(pasosDe(e), p))
  if (k === i && p === paso && actual) return
  if (k !== i || !actual) {
    const adelante = k > i
    const viejo = actual
    if (viejo) {
      viejo.salir()
      viejo.el.classList.add('saliendo', adelante ? 'hacia-izq' : 'hacia-der')
      viejo.el.removeAttribute('data-escena')
      setTimeout(() => viejo.el.remove(), 450)
    }
    i = k
    paso = p
    actual = montarEscena(e, ctx)
    actual.el.classList.add('entra', adelante || !viejo ? 'desde-der' : 'desde-izq')
    escenario.append(actual.el)
    actual.paso(p, false)
    setTimeout(() => actual?.el.classList.remove('entra', 'desde-der', 'desde-izq'), 1200)
  } else {
    paso = p
    actual.paso(p, true)
  }
  pintarProgreso()
  history.replaceState(null, '', `#${i + 1}/${paso}`)
  if (local) avisar({ tipo: 'ir', i, paso })
}

/** #3/1 (escena 3, paso 1). También acepta #<id-de-escena>/<paso> y el formato de eko #3.1. */
function desdeHash(): [number, number] {
  const m = /^#([^/.]+)(?:[/.](\d+))?$/.exec(decodeURIComponent(location.hash))
  if (!m) return [0, 0]
  const p = Number(m[2] || 0)
  if (/^\d+$/.test(m[1]!)) return [Number(m[1]) - 1, p]
  const k = taller.escenas.findIndex((e) => e.id === m[1])
  return [Math.max(0, k), p]
}

addEventListener('hashchange', () => {
  const [k, p] = desdeHash()
  if (k !== i || p !== paso) ir(k, p)
})

addEventListener('keydown', (ev) => {
  const d = direccionTecla(ev)
  if (d) {
    ev.preventDefault()
    const [k, p] = mover(taller, i, paso, d)
    ir(k, p)
    return
  }
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return
  if (ev.key === 'Home') ir(0, 0)
  else if (ev.key === 'End') ir(total - 1, 0)
  else if (ev.key === 'f' || ev.key === 'F') {
    if (document.fullscreenElement) void document.exitFullscreen()
    else document.documentElement.requestFullscreen?.().catch(() => {})
  } else if (ev.key === 'p' || ev.key === 'P') {
    window.open(`presentador.html${location.search}`, 'lego-presentador', 'width=1280,height=800')
  }
})

// El cursor se esconde tras 2 s quieto (en el proyector distrae).
let quieto: ReturnType<typeof setTimeout> | undefined
addEventListener('mousemove', () => {
  document.body.classList.remove('sin-cursor')
  clearTimeout(quieto)
  quieto = setTimeout(() => document.body.classList.add('sin-cursor'), 2000)
})

const [k0, p0] = desdeHash()
ir(k0, p0, false)
avisar({ tipo: 'ir', i, paso })

// Gancho para pruebas y depuración.
;(window as any).lego = {
  taller,
  deprueba,
  ir: (k: number, p = 0) => ir(k, p),
  get estado() {
    return { i, paso, escena: taller.escenas[i]!.id, pasos: pasosDe(taller.escenas[i]!) }
  },
}
