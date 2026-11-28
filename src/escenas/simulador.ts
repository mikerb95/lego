import type { Renderizador } from '../tipos'

/**
 * Simulador: el robot visto desde arriba en una cuadrícula (una celda = 20 cm).
 * Entiende los mismos comandos que la terminal del panel (con sus alias y
 * límites) y ejecuta una línea de `programa` por paso, con rastro, meta y
 * obstáculos. Hacia atrás recalcula el estado sin animar.
 *
 * Coordenadas: x hacia la derecha, y hacia abajo. Rumbo 0 = arriba, 90 = derecha;
 * girar con grados positivos = a la derecha.
 */

const CM_CELDA = 20
const MAX_CM = 100
const MAX_GRADOS = 360
const U = 100 // unidades SVG por celda

interface Estado { x: number; y: number; rumbo: number }
type Accion =
  | { t: 'mover'; desde: Estado; hasta: Estado; choque: '' | 'obstaculo' | 'borde' }
  | { t: 'girar'; desde: Estado; hasta: Estado }
  | { t: 'pausa'; ms: number; texto: string }
  | { t: 'error'; texto: string }
interface Orden { nombre: string; args: string[]; crudo: string }

const ALIAS: Record<string, string> = { av: 'avanzar', re: 'atras', 'atrás': 'atras', gi: 'girar', de: 'derecha', iz: 'izquierda' }

/** Parte una línea como el panel: separa por `;` y `repetir n:` repite todo lo que sigue. */
export function analizar(linea: string): Orden[] {
  const trozos = linea.split(/;|\n/).map((s) => s.trim()).filter(Boolean)
  const out: Orden[] = []
  for (let i = 0; i < trozos.length; i++) {
    const rep = /^repetir\s+(\d+)\s*:\s*(.*)$/i.exec(trozos[i])
    if (rep) {
      const veces = Math.min(Number(rep[1]), 50)
      const cuerpo = [rep[2], ...trozos.slice(i + 1)].filter(Boolean).join(';')
      const sub = analizar(cuerpo)
      for (let v = 0; v < veces; v++) out.push(...sub)
      break
    }
    const [cab, ...args] = trozos[i].split(/\s+/)
    const n = cab.toLowerCase()
    out.push({ nombre: ALIAS[n] ?? n, args, crudo: trozos[i] })
  }
  return out
}

interface Mundo { columnas: number; filas: number; bloqueado: Set<string> }

const num = (s: string | undefined, def: number) => {
  const v = Number(String(s ?? '').replace(',', '.'))
  return s === undefined || Number.isNaN(v) ? def : v
}
const limitar = (v: number, max: number) => Math.max(-max, Math.min(max, v))

/** Movimiento en línea recta con detección de bordes y obstáculos (muestreo fino). */
function mover(e: Estado, cm: number, m: Mundo): Accion {
  const celdas = cm / CM_CELDA
  const rad = (e.rumbo * Math.PI) / 180
  const dx = Math.sin(rad), dy = -Math.cos(rad)
  const pasos = Math.max(1, Math.ceil(Math.abs(celdas) * 20))
  let ultimo = { ...e }
  let choque: '' | 'obstaculo' | 'borde' = ''
  for (let i = 1; i <= pasos; i++) {
    const d = (celdas * i) / pasos
    const x = e.x + dx * d, y = e.y + dy * d
    if (x < 0 || y < 0 || x > m.columnas || y > m.filas) { choque = 'borde'; break }
    if (m.bloqueado.has(`${Math.floor(x)},${Math.floor(y)}`)) { choque = 'obstaculo'; break }
    ultimo = { x, y, rumbo: e.rumbo }
  }
  return { t: 'mover', desde: e, hasta: ultimo, choque }
}

/** Traduce una orden a acciones y devuelve el estado final. */
function ejecutar(o: Orden, e: Estado, m: Mundo): { acciones: Accion[]; fin: Estado } {
  const girar = (g: number): { acciones: Accion[]; fin: Estado } => {
    const fin = { ...e, rumbo: e.rumbo + limitar(g, MAX_GRADOS) }
    return { acciones: [{ t: 'girar', desde: e, hasta: fin }], fin }
  }
  switch (o.nombre) {
    case 'avanzar':
    case 'atras': {
      if (o.args[0] === undefined || Number.isNaN(Number(o.args[0].replace(',', '.')))) return { acciones: [{ t: 'error', texto: `${o.nombre} necesita centímetros` }], fin: e }
      const cm = limitar(num(o.args[0], 0), MAX_CM) * (o.nombre === 'atras' ? -1 : 1)
      const a = mover(e, cm, m) as Extract<Accion, { t: 'mover' }>
      return { acciones: [a], fin: a.hasta }
    }
    case 'girar': return girar(num(o.args[0], 0))
    case 'derecha': return girar(Math.abs(num(o.args[0], 90)))
    case 'izquierda': return girar(-Math.abs(num(o.args[0], 90)))
    case 'esperar': return { acciones: [{ t: 'pausa', ms: Math.min(num(o.args[0], 1) * 1000, 1400), texto: `esperar ${num(o.args[0], 1)} s` }], fin: e }
    case 'pitar': return { acciones: [{ t: 'pausa', ms: 500, texto: 'pii' }], fin: e }
    case 'pantalla': return { acciones: [{ t: 'pausa', ms: 900, texto: o.args.join(' ') || 'pantalla' }], fin: e }
    case 'ojos': case 'sensor': case 'estado': case 'motor': case 'parar':
      return { acciones: [{ t: 'pausa', ms: 500, texto: o.crudo }], fin: e }
    default: return { acciones: [{ t: 'error', texto: `no conozco "${o.nombre}"` }], fin: e }
  }
}

/** Ejecuta una línea completa del programa. */
function linea(texto: string, e: Estado, m: Mundo): { acciones: Accion[]; fin: Estado } {
  const acciones: Accion[] = []
  let fin = e
  for (const o of analizar(texto)) {
    const r = ejecutar(o, fin, m)
    acciones.push(...r.acciones)
    fin = r.fin
    if (r.acciones.some((a) => a.t === 'mover' && a.choque)) break // el robot real también se detiene
  }
  return { acciones, fin }
}

const RUMBO_TXT = (r: number) => {
  const g = ((Math.round(r) % 360) + 360) % 360
  return ({ 0: 'norte', 90: 'este', 180: 'sur', 270: 'oeste' } as Record<number, string>)[g] ?? `${g}°`
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))

const render: Renderizador<'simulador'> = (escena, ctx) => {
  const d = escena.datos
  const columnas = d.cuadricula?.columnas ?? 8
  const filas = d.cuadricula?.filas ?? 5
  const ini = d.inicio ?? { x: 0, y: filas - 1, rumbo: 0 as const }
  const inicio: Estado = { x: ini.x + 0.5, y: ini.y + 0.5, rumbo: ini.rumbo }
  const obst = d.obstaculos ?? []
  const mundo: Mundo = { columnas, filas, bloqueado: new Set(obst.map((o) => `${o.x},${o.y}`)) }
  const reducido = ctx.presentador || matchMedia('(prefers-reduced-motion: reduce)').matches

  // Precalcula cada línea: estado al empezar, acciones y resultado.
  const plan: { desde: Estado; acciones: Accion[]; fin: Estado }[] = []
  let e = inicio
  for (const t of d.programa) {
    const r = linea(t, e, mundo)
    plan.push({ desde: e, ...r })
    e = r.fin
  }

  const W = columnas * U, H = filas * U
  let celdas = ''
  for (let x = 1; x < columnas; x++) celdas += `M${x * U} 0V${H}`
  for (let y = 1; y < filas; y++) celdas += `M0 ${y * U}H${W}`

  const el = document.createElement('div')
  el.className = 'tl-simulador'
  el.innerHTML = `
    <div class="tl-simulador-mesa">
      <svg class="tl-simulador-svg" viewBox="-12 -12 ${W + 24} ${H + 24}" role="img" aria-label="Cuadrícula vista desde arriba con el robot">
        <rect class="tl-simulador-piso" x="0" y="0" width="${W}" height="${H}" rx="14"/>
        <path class="tl-simulador-rejilla" d="${celdas}"/>
        ${obst.map((o) => `<g class="tl-simulador-obst"><rect x="${o.x * U + 10}" y="${o.y * U + 10}" width="${U - 20}" height="${U - 20}" rx="12"/><path d="M${o.x * U + 30} ${o.y * U + 30}l40 40M${o.x * U + 70} ${o.y * U + 30}l-40 40"/></g>`).join('')}
        ${d.meta ? `<g class="tl-simulador-meta"><rect x="${d.meta.x * U + 8}" y="${d.meta.y * U + 8}" width="${U - 16}" height="${U - 16}" rx="14"/><path d="M${d.meta.x * U + 38} ${d.meta.y * U + 74}V${d.meta.y * U + 24}l34 12-34 12"/></g>` : ''}
        <g class="tl-simulador-inicio"><circle cx="${inicio.x * U}" cy="${inicio.y * U}" r="10"/></g>
        <polyline class="tl-simulador-rastro" points=""/>
        <g class="tl-simulador-robot">
          <g class="tl-simulador-giro">
            <rect class="rueda" x="-40" y="-30" width="14" height="60" rx="6"/>
            <rect class="rueda" x="26" y="-30" width="14" height="60" rx="6"/>
            <rect class="cuerpo" x="-28" y="-34" width="56" height="68" rx="14"/>
            <circle class="ojo" cx="-11" cy="-22" r="6"/><circle class="ojo" cx="11" cy="-22" r="6"/>
            <path class="frente" d="M-10 2l10-14 10 14"/>
          </g>
          <g class="tl-simulador-globo" transform="translate(0 -62)"><rect x="-90" y="-26" width="180" height="40" rx="12"/><text y="2" text-anchor="middle"></text></g>
        </g>
      </svg>
      <div class="tl-simulador-aviso" aria-live="polite"></div>
    </div>
    <aside class="tl-simulador-lado">
      <ol class="tl-simulador-prog">
        ${d.programa.map((t, i) => `<li data-i="${i}"><span class="n">${i + 1}</span><code>${esc(t)}</code><span class="marca"></span></li>`).join('')}
      </ol>
      <div class="tl-simulador-estado">
        <div><span>posición</span><b class="pos"></b></div>
        <div><span>mira al</span><b class="rum"></b></div>
        <div><span>celda</span><b>${CM_CELDA} cm</b></div>
      </div>
    </aside>`

  const robot = el.querySelector('.tl-simulador-robot') as SVGGElement
  const giro = el.querySelector('.tl-simulador-giro') as SVGGElement
  const globo = el.querySelector('.tl-simulador-globo') as SVGGElement
  const globoTxt = globo.querySelector('text') as SVGTextElement
  const rastro = el.querySelector('.tl-simulador-rastro') as SVGPolylineElement
  const aviso = el.querySelector('.tl-simulador-aviso') as HTMLElement
  const items = [...el.querySelectorAll<HTMLLIElement>('.tl-simulador-prog li')]
  const posTxt = el.querySelector('.pos') as HTMLElement
  const rumTxt = el.querySelector('.rum') as HTMLElement

  let raf = 0
  let anterior = 0
  let puntos: string[] = []

  const pt = (s: Estado) => `${(s.x * U).toFixed(1)},${(s.y * U).toFixed(1)}`
  function colocar(s: Estado) {
    robot.setAttribute('transform', `translate(${s.x * U} ${s.y * U})`)
    giro.setAttribute('transform', `rotate(${s.rumbo})`)
    const cx = (s.x - inicio.x) * CM_CELDA, cy = (inicio.y - s.y) * CM_CELDA
    posTxt.textContent = `${Math.round(cx)} , ${Math.round(cy)} cm`
    rumTxt.textContent = RUMBO_TXT(s.rumbo)
  }
  function decir(t: string) {
    globo.classList.toggle('on', !!t)
    globoTxt.textContent = t.length > 18 ? t.slice(0, 17) + '…' : t
  }
  function avisar(acciones: Accion[], fin: Estado, ultima: boolean) {
    const choque = acciones.find((a) => a.t === 'mover' && a.choque) as Extract<Accion, { t: 'mover' }> | undefined
    const error = acciones.find((a) => a.t === 'error') as Extract<Accion, { t: 'error' }> | undefined
    const enMeta = d.meta && Math.floor(fin.x) === d.meta.x && Math.floor(fin.y) === d.meta.y
    let txt = '', cls = ''
    if (error) { txt = `✗ ${error.texto}`; cls = 'mal' }
    else if (choque) { txt = choque.choque === 'borde' ? '■ Llegó al borde y se detuvo' : '■ Obstáculo: se detuvo antes de chocar'; cls = 'mal' }
    else if (enMeta) { txt = '✓ Llegó a la meta'; cls = 'ok' }
    else if (ultima && d.meta) { txt = 'No llegó a la meta. ¿Qué línea cambiaría?'; cls = 'ojo' }
    aviso.textContent = txt
    aviso.className = `tl-simulador-aviso ${cls}`
    el.classList.toggle('en-meta', !!enMeta)
  }
  function marcar(k: number) {
    items.forEach((li, i) => {
      const p = plan[i]
      const mal = p.acciones.some((a) => a.t === 'error' || (a.t === 'mover' && !!a.choque))
      li.classList.toggle('activa', i === k - 1)
      li.classList.toggle('hecha', i < k)
      li.classList.toggle('mal', i < k && mal)
    })
  }
  /** Puntos del rastro de las primeras k líneas. */
  function rastroHasta(k: number): string[] {
    const out = [pt(inicio)]
    for (let i = 0; i < k; i++) for (const a of plan[i].acciones) if (a.t === 'mover') out.push(pt(a.hasta))
    return out
  }

  const parar = () => { cancelAnimationFrame(raf); raf = 0 }

  function paso(n: number) {
    const k = Math.max(0, Math.min(n, plan.length))
    parar()
    marcar(k)
    decir('')
    const anima = !reducido && k > 0 && k === anterior + 1
    anterior = k
    if (!anima) {
      const s = k > 0 ? plan[k - 1].fin : inicio
      puntos = rastroHasta(k)
      rastro.setAttribute('points', puntos.join(' '))
      colocar(s)
      if (k > 0) avisar(plan[k - 1].acciones, s, k === plan.length)
      else { aviso.textContent = ''; aviso.className = 'tl-simulador-aviso'; el.classList.remove('en-meta') }
      return
    }

    // Anima las acciones de la línea k una tras otra.
    const { desde, acciones, fin } = plan[k - 1]
    puntos = rastroHasta(k - 1)
    rastro.setAttribute('points', puntos.join(' '))
    colocar(desde)
    aviso.textContent = ''
    aviso.className = 'tl-simulador-aviso'
    el.classList.remove('en-meta')
    let i = 0
    let t0 = 0
    const dur = (a: Accion) => a.t === 'mover' ? Math.max(260, Math.hypot(a.hasta.x - a.desde.x, a.hasta.y - a.desde.y) * 420)
      : a.t === 'girar' ? Math.max(220, Math.abs(a.hasta.rumbo - a.desde.rumbo) * 4.2)
      : a.t === 'pausa' ? a.ms : 700
    const suave = (p: number) => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
    const cuadro = (t: number) => {
      if (i >= acciones.length) { decir(''); avisar(acciones, fin, k === plan.length); raf = 0; return }
      const a = acciones[i]
      if (!t0) {
        t0 = t
        if (a.t === 'pausa') decir(a.texto)
        if (a.t === 'error') decir('✗ ?')
      }
      const p = Math.min(1, (t - t0) / dur(a))
      const q = suave(p)
      if (a.t === 'mover' || a.t === 'girar') {
        const s = { x: a.desde.x + (a.hasta.x - a.desde.x) * q, y: a.desde.y + (a.hasta.y - a.desde.y) * q, rumbo: a.desde.rumbo + (a.hasta.rumbo - a.desde.rumbo) * q }
        colocar(s)
        if (a.t === 'mover') rastro.setAttribute('points', [...puntos, pt(s)].join(' '))
      }
      if (p >= 1) {
        if (a.t === 'mover') { puntos.push(pt(a.hasta)); if (a.choque) robot.classList.add('choca') }
        if (a.t === 'pausa' || a.t === 'error') decir('')
        i++
        t0 = 0
      }
      raf = requestAnimationFrame(cuadro)
    }
    robot.classList.remove('choca')
    raf = requestAnimationFrame(cuadro)
  }

  return { el, paso, salir: parar }
}

export default render
