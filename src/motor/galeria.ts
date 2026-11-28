/**
 * Galería (galeria.html): todas las escenas de src/contenido/muestras.ts en
 * una cuadrícula, cada una en su lienzo escalado, con botones para recorrer
 * sus pasos. El teclado recorre la galería en orden, como el proyector:
 * avanza los pasos de la escena seleccionada y luego pasa a la siguiente.
 * `?tipo=robot` muestra solo ese tipo.
 */
import type { Contexto } from '../tipos'
import { cargarTaller, direccionTecla, el, lienzoEscalado, mover, pasosDe } from './comun'
import { hayRenderizador, montarEscena, type Montada } from './registro'

const { taller, deprueba } = cargarTaller('muestras')
const ctx: Contexto = { taller, presentador: false }
const filtro = new URLSearchParams(location.search).get('tipo')

const app = document.getElementById('app')!
app.className = 'ga'

const cab = el('header', 'ga-top')
const tit = el('div')
tit.append(el('span', 'pr-kicker', 'Galería de escenas'), el('h1', '', taller.titulo))
const tipos = [...new Set(taller.escenas.map((e) => e.datos.tipo))]
const listos = tipos.filter(hayRenderizador).length
const resumen = el('p', 'ga-resumen', `${taller.escenas.length} escenas · ${listos} de ${tipos.length} tipos con renderizador${deprueba ? ' · taller de prueba (falta muestras.ts)' : ''}`)
const filtros = el('nav', 'ga-filtros')
const todos = el('a', filtro ? '' : 'on', 'Todas')
todos.href = location.pathname
filtros.append(todos)
for (const t of tipos) {
  const a = el('a', `${t === filtro ? 'on' : ''} ${hayRenderizador(t) ? '' : 'falta'}`.trim(), t)
  a.href = `?tipo=${encodeURIComponent(t)}`
  filtros.append(a)
}
cab.append(tit, resumen, filtros)

const rejilla = el('main', 'ga-rejilla')
app.append(cab, rejilla)

interface Tarjeta {
  k: number
  paso: number
  m: Montada
  card: HTMLElement
  ir(p: number): void
}
const tarjetas: Tarjeta[] = []

taller.escenas.forEach((e, k) => {
  if (filtro && e.datos.tipo !== filtro) return
  const n = pasosDe(e)
  const card = el('article', 'ga-tarjeta')
  card.tabIndex = -1
  const sup = el('div', 'ga-sup')
  sup.append(el('span', 'ga-num', String(k + 1).padStart(2, '0')), el('span', `tk ${hayRenderizador(e.datos.tipo) ? 't1' : 't2'}`, e.datos.tipo))
  if (!hayRenderizador(e.datos.tipo)) sup.append(el('span', 'ga-falta', 'pendiente'))
  const caja = el('div', 'ga-mini')
  const lienzo = lienzoEscalado(caja)
  lienzo.dataset.lienzo = ''
  const m = montarEscena(e, ctx)
  lienzo.append(m.el)

  const pie = el('div', 'ga-pie')
  const txt = el('div', 'ga-txt')
  txt.append(el('b', '', e.titulo), el('small', '', `${e.id} · ${e.minutos} min`))
  const ctl = el('div', 'ga-ctl')
  const ant = el('button', 'ga-btn', '‹')
  ant.setAttribute('aria-label', 'Paso anterior')
  ant.dataset.accion = 'anterior'
  const cont = el('span', 'ga-paso')
  const sig = el('button', 'ga-btn', '›')
  sig.setAttribute('aria-label', 'Paso siguiente')
  sig.dataset.accion = 'siguiente'
  const abrir = el('a', 'ga-abrir', 'Abrir')
  abrir.href = `index.html?taller=muestras#${k + 1}/0`
  abrir.target = '_blank'
  ctl.append(ant, cont, sig, abrir)
  pie.append(txt, ctl)
  card.append(sup, caja, pie)
  rejilla.append(card)

  const t: Tarjeta = {
    k,
    paso: 0,
    m,
    card,
    ir(p) {
      p = Math.max(0, Math.min(n, p))
      const animar = p !== t.paso
      t.paso = p
      m.paso(p, animar)
      cont.textContent = n ? `${p} / ${n}` : 'sin pasos'
      ant.disabled = p === 0
      sig.disabled = p === n
    },
  }
  ant.addEventListener('click', () => (seleccionar(t), t.ir(t.paso - 1)))
  sig.addEventListener('click', () => (seleccionar(t), t.ir(t.paso + 1)))
  caja.addEventListener('click', () => seleccionar(t))
  t.ir(0)
  tarjetas.push(t)
})

// ---------- Selección y teclado ----------
let sel = 0
function seleccionar(t: Tarjeta) {
  sel = tarjetas.indexOf(t)
  for (const x of tarjetas) x.card.classList.toggle('sel', x === t)
}
if (tarjetas[0]) seleccionar(tarjetas[0])

addEventListener('keydown', (ev) => {
  const d = direccionTecla(ev)
  if (!d || !tarjetas.length) return
  ev.preventDefault()
  // Recorre solo las escenas visibles, en el orden de muestras.ts.
  const t = tarjetas[sel]!
  const vista = { ...taller, escenas: tarjetas.map((x) => taller.escenas[x.k]!) }
  const [k, p] = mover(vista, sel, t.paso, d)
  const nueva = tarjetas[k]!
  if (nueva !== t) {
    seleccionar(nueva)
    nueva.card.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }
  nueva.ir(p)
})

;(window as any).lego = {
  taller,
  get estado() {
    const t = tarjetas[sel]
    return t ? { i: t.k, paso: t.paso, escena: taller.escenas[t.k]!.id } : null
  },
}
