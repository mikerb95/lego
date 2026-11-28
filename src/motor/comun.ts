/**
 * Piezas compartidas por proyector, presentador y galería: carga del taller,
 * estilos, canal entre ventanas, teclas y lienzos escalados.
 */
import type { Escena, Taller } from '../tipos'
import { prueba } from './prueba'

// Todos los estilos de src/estilos (base.css primero por orden alfabético).
import.meta.glob('../estilos/*.css', { eager: true })

export const ANCHO = 1600
export const ALTO = 900

type ModTaller = { default?: Taller; taller?: Taller; muestras?: Taller }
const contenidos = import.meta.glob<ModTaller>('../contenido/*.ts', { eager: true })

const deModulo = (m?: ModTaller) => m?.default ?? m?.taller ?? m?.muestras

/**
 * El taller que se presenta. `?taller=muestras` usa la galería de muestras.
 * Mientras el archivo no exista, un taller mínimo de prueba.
 */
export function cargarTaller(nombre?: 'taller' | 'muestras'): { taller: Taller; deprueba: boolean } {
  const pedido = nombre ?? (new URLSearchParams(location.search).get('taller') === 'muestras' ? 'muestras' : 'taller')
  const t = deModulo(contenidos[`../contenido/${pedido}.ts`])
  if (t && Array.isArray(t.escenas) && t.escenas.length) return { taller: t, deprueba: false }
  return { taller: prueba, deprueba: true }
}

/** Pasos válidos de una escena (nunca negativos). */
export const pasosDe = (e: Escena) => Math.max(0, Number(e.pasos) || 0)

// ---------- Canal entre proyector y presentador ----------
export type Mensaje = { tipo: 'ir'; i: number; paso: number } | { tipo: 'hola' }

export function canal(alRecibir: (m: Mensaje) => void): (m: Mensaje) => void {
  if (typeof BroadcastChannel === 'undefined') return () => {}
  const bc = new BroadcastChannel('lego-taller')
  bc.onmessage = (ev) => alRecibir(ev.data as Mensaje)
  return (m) => bc.postMessage(m)
}

// ---------- Teclas ----------
/** 1 avanza, -1 retrocede, 0 nada. Flechas, PageDown/PageUp (clicker) y espacio. */
export function direccionTecla(ev: KeyboardEvent): 1 | -1 | 0 {
  const t = ev.target as HTMLElement | null
  if (t?.closest?.('input, textarea, select, [contenteditable="true"]')) return 0
  if (ev.key === ' ' && t?.closest?.('button, a, summary')) return 0
  if (ev.altKey || ev.ctrlKey || ev.metaKey) return 0
  if (['ArrowRight', 'PageDown', ' ', 'ArrowDown', 'Enter'].includes(ev.key)) return 1
  if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(ev.key)) return -1
  return 0
}

/** Posición siguiente o anterior dentro del taller (pasos primero, luego escenas). */
export function mover(taller: Taller, i: number, paso: number, dir: 1 | -1): [number, number] {
  const es = taller.escenas
  if (dir === 1) {
    if (paso < pasosDe(es[i]!)) return [i, paso + 1]
    if (i < es.length - 1) return [i + 1, 0]
    return [i, paso]
  }
  if (paso > 0) return [i, paso - 1]
  if (i > 0) return [i - 1, pasosDe(es[i - 1]!)]
  return [i, paso]
}

// ---------- Lienzo escalado ----------
/**
 * Crea un lienzo de 1600x900 dentro de `caja` y lo escala para que quepa
 * completo (ajuste por ancho y alto). Devuelve el lienzo.
 */
export function lienzoEscalado(caja: HTMLElement, clase = ''): HTMLElement {
  caja.classList.add('tl-caja')
  const lienzo = document.createElement('div')
  lienzo.className = `tl-lienzo ${clase}`.trim()
  caja.append(lienzo)
  const ajustar = () => {
    const r = caja.getBoundingClientRect()
    if (!r.width || !r.height) return
    const s = Math.min(r.width / ANCHO, r.height / ALTO)
    lienzo.style.setProperty('--escala', String(s))
  }
  new ResizeObserver(ajustar).observe(caja)
  ajustar()
  return lienzo
}

/** Minutos y segundos (o horas) de una duración en ms. */
export function reloj(ms: number): string {
  const neg = ms < 0
  const s = Math.floor(Math.abs(ms) / 1000)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  const txt = h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${String(m).padStart(2, '0')}:${ss}`
  return neg ? `-${txt}` : txt
}

/** Crea un elemento con clase y texto. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, clase = '', texto?: string): HTMLElementTagNameMap[K] {
  const x = document.createElement(tag)
  if (clase) x.className = clase
  if (texto !== undefined) x.textContent = texto
  return x
}
