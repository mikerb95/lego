import type { Escena, Renderizador } from '../tipos'

/* Utilidades compartidas por las escenas generales (lego-00). Viven aquí porque
   registro.ts trata cada archivo de src/escenas como una escena; las demás
   escenas generales las importan con `import { h, cabecera } from './portada'`. */

type Hijo = Node | string | null | undefined | false

/** Crea un elemento con clases y atributos. `props.texto` llena textContent. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  clases = '',
  hijos: Hijo[] = [],
  atributos: Record<string, string> = {},
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  if (clases) el.className = clases
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v)
  for (const hijo of hijos) {
    if (hijo === null || hijo === undefined || hijo === false) continue
    el.append(typeof hijo === 'string' ? document.createTextNode(hijo) : hijo)
  }
  return el
}

/** Texto con `*palabra*` marcada como acento de color (nunca cursiva). */
export function conAcento(texto: string): Node[] {
  return texto.split(/(\*[^*]+\*)/g).filter(Boolean).map((parte) =>
    parte.startsWith('*') && parte.endsWith('*') && parte.length > 2
      ? h('span', 'acento', [parte.slice(1, -1)])
      : document.createTextNode(parte),
  )
}

/** Kicker y título de la escena con las clases comunes de base.css. */
export function cabecera(escena: Escena, extra = ''): HTMLElement {
  return h('header', `tl-cab ${extra}`.trim(), [
    h('p', 'tl-kicker', [escena.kicker]),
    h('h2', 'tl-titulo', conAcento(escena.titulo)),
  ])
}

/** Raíz de una escena general: ocupa el lienzo completo. */
export function raiz(tipo: string, oscura = false): HTMLElement {
  return h('section', `tl-esc tl-${tipo}${oscura ? ' oscura' : ''}`, [], { 'data-tipo': tipo })
}

/** Enciende los elementos cuyo índice es menor que `n` (sirve hacia atrás). */
export function revelar(items: Element[], n: number): void {
  items.forEach((el, i) => el.classList.toggle('on', i < n))
}

/** mm:ss con cifras tabulares. */
export function reloj(segundos: number): string {
  const s = Math.max(0, Math.ceil(segundos))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/* ---------- Portada ---------- */

const COLORES = ['deep', 'forest', 'clay', 'aqua', 'deep', 'forest', 'clay']

/** Ladrillo de LEGO dibujado con CSS (cuerpo y botones). */
export function ladrillo(color: string, botones = 4, clases = ''): HTMLElement {
  const fila = h('span', 'tl-lad-botones')
  for (let i = 0; i < botones; i++) fila.append(h('i'))
  return h('span', `tl-lad c-${color} ${clases}`.trim(), [fila, h('span', 'tl-lad-cuerpo')], { 'aria-hidden': 'true' })
}

const portada: Renderizador<'portada'> = (escena, ctx) => {
  const el = raiz('portada', true)
  const firma = escena.datos.firma ?? ctx.taller.firma

  const pila = h('div', 'tl-portada-pila', [], { 'aria-hidden': 'true' })
  // Una pila escalonada de ladrillos que cae al llegar.
  const filas: [number, number][] = [[4, 0], [2, 1], [4, 2], [2, 3], [4, 4], [3, 5]]
  filas.forEach(([botones, i]) => {
    const lad = ladrillo(COLORES[i % COLORES.length], botones, 'tl-portada-lad')
    lad.style.setProperty('--i', String(i))
    lad.style.setProperty('--x', `${[0, 64, 32, 160, 16, 96][i]}px`)
    pila.append(lad)
  })

  el.append(
    h('p', 'tl-kicker', [escena.kicker]),
    h('div', 'tl-portada-cuerpo', [
      h('h1', 'tl-titulo tl-portada-titulo', conAcento(escena.titulo)),
      h('p', 'tl-portada-sub', [escena.datos.subtitulo]),
      firma ? h('p', 'tl-portada-firma', [firma]) : null,
    ]),
    pila,
  )
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('llego')))
  return { el, salir: () => el.classList.remove('llego') }
}

export default portada
