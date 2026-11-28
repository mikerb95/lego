import type { Renderizador } from '../tipos'

/**
 * Demo en vivo: QR y enlace al panel del robot en el modo indicado, la lista
 * de pedidos para decir en voz alta y el plan B siempre visible.
 * La escena no habla con el robot: solo muestra el enlace.
 * El QR se genera aquí mismo (codificador propio, sin dependencias).
 */

const PANEL = 'https://robot.classify.in.net/'

const MODOS = {
  chat: { nombre: 'Chat con IA', texto: 'Se le escribe en español. Claude Opus 5.5 elige las herramientas.' },
  control: { nombre: 'Control remoto', texto: 'Flechas en el celular: mantener apretado mueve, soltar frena.' },
  terminal: { nombre: 'Terminal', texto: 'Órdenes exactas, sin IA de por medio.' },
} as const

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))

/* ------------------------------------------------------------------------- */
/* Codificador QR mínimo: modo byte, corrección M, versiones 1 a 9.          */
/* Sigue la norma ISO 18004 (mismo método que la librería de Nayuki).        */
/* ------------------------------------------------------------------------- */

const ECC_M = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22] // codewords de corrección por bloque
const BLOQUES_M = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5]

function modulosDatos(v: number): number {
  let r = (16 * v + 128) * v + 64
  if (v >= 2) {
    const na = Math.floor(v / 7) + 2
    r -= (25 * na - 10) * na - 55
    if (v >= 7) r -= 36
  }
  return r
}
const capacidad = (v: number) => Math.floor(modulosDatos(v) / 8) - ECC_M[v] * BLOQUES_M[v]

function gfMul(x: number, y: number): number {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z
}
function rsDivisor(grado: number): number[] {
  const r = new Array(grado).fill(0)
  r[grado - 1] = 1
  let raiz = 1
  for (let i = 0; i < grado; i++) {
    for (let j = 0; j < r.length; j++) {
      r[j] = gfMul(r[j], raiz)
      if (j + 1 < r.length) r[j] ^= r[j + 1]
    }
    raiz = gfMul(raiz, 0x02)
  }
  return r
}
function rsResto(datos: number[], div: number[]): number[] {
  const r = div.map(() => 0)
  for (const b of datos) {
    const f = b ^ (r.shift() as number)
    r.push(0)
    div.forEach((c, i) => (r[i] ^= gfMul(c, f)))
  }
  return r
}

export function qr(texto: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(texto)]
  let v = 1
  while (v <= 9 && 4 + 8 + bytes.length * 8 > capacidad(v) * 8) v++
  if (v > 9) throw new Error('Texto demasiado largo para el QR')

  // Flujo de bits: modo byte (0100), largo en 8 bits, datos, terminador, relleno.
  const bits: number[] = []
  const poner = (val: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1) }
  poner(4, 4); poner(bytes.length, 8); bytes.forEach((b) => poner(b, 8))
  const capBits = capacidad(v) * 8
  poner(0, Math.min(4, capBits - bits.length))
  poner(0, (8 - (bits.length % 8)) % 8)
  for (let p = 0xec; bits.length < capBits; p ^= 0xec ^ 0x11) poner(p, 8)
  const datos: number[] = []
  for (let i = 0; i < bits.length; i += 8) datos.push(parseInt(bits.slice(i, i + 8).join(''), 2))

  // Bloques con corrección y entrelazado.
  const nb = BLOQUES_M[v], eccLen = ECC_M[v]
  const crudos = Math.floor(modulosDatos(v) / 8)
  const cortos = nb - (crudos % nb)
  const largoCorto = Math.floor(crudos / nb)
  const div = rsDivisor(eccLen)
  const bloques: number[][] = []
  for (let i = 0, k = 0; i < nb; i++) {
    const dat = datos.slice(k, k + largoCorto - eccLen + (i < cortos ? 0 : 1))
    k += dat.length
    const ecc = rsResto(dat, div)
    if (i < cortos) dat.push(0)
    bloques.push(dat.concat(ecc))
  }
  const final: number[] = []
  for (let i = 0; i < bloques[0].length; i++)
    bloques.forEach((b, j) => { if (i !== largoCorto - eccLen || j >= cortos) final.push(b[i]) })

  // Matriz y patrones fijos.
  const n = v * 4 + 17
  const mod = Array.from({ length: n }, () => new Array<boolean>(n).fill(false))
  const fijo = Array.from({ length: n }, () => new Array<boolean>(n).fill(false))
  const fijar = (x: number, y: number, osc: boolean) => { mod[y][x] = osc; fijo[y][x] = true }
  for (let i = 0; i < n; i++) { fijar(6, i, i % 2 === 0); fijar(i, 6, i % 2 === 0) }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]])
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy
      const dist = Math.max(Math.abs(dx), Math.abs(dy))
      if (x >= 0 && x < n && y >= 0 && y < n) fijar(x, y, dist !== 2 && dist !== 4)
    }
  if (v > 1) {
    const na = Math.floor(v / 7) + 2
    const paso = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2
    const pos = [6]
    for (let p = n - 7; pos.length < na; p -= paso) pos.splice(1, 0, p)
    pos.forEach((a, i) => pos.forEach((b, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) return
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) fijar(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
    }))
  }
  const formato = (mascara: number) => {
    const d = (0 << 3) | mascara // nivel M = 00
    let r = d
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537)
    const b = ((d << 10) | r) ^ 0x5412
    const bit = (i: number) => ((b >>> i) & 1) === 1
    for (let i = 0; i <= 5; i++) fijar(8, i, bit(i))
    fijar(8, 7, bit(6)); fijar(8, 8, bit(7)); fijar(7, 8, bit(8))
    for (let i = 9; i < 15; i++) fijar(14 - i, 8, bit(i))
    for (let i = 0; i < 8; i++) fijar(n - 1 - i, 8, bit(i))
    for (let i = 8; i < 15; i++) fijar(8, n - 15 + i, bit(i))
    fijar(8, n - 8, true)
  }
  formato(0)
  if (v >= 7) {
    let r = v
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25)
    const b = (v << 12) | r
    for (let i = 0; i < 18; i++) {
      const bit = ((b >>> i) & 1) === 1
      const a = n - 11 + (i % 3), c = Math.floor(i / 3)
      fijar(a, c, bit); fijar(c, a, bit)
    }
  }

  // Datos en zigzag.
  let i = 0
  for (let der = n - 1; der >= 1; der -= 2) {
    if (der === 6) der = 5
    for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
      const x = der - j
      const sube = ((der + 1) & 2) === 0
      const y = sube ? n - 1 - vert : vert
      if (!fijo[y][x] && i < final.length * 8) { mod[y][x] = ((final[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++ }
    }
  }

  // Máscara: se prueba cada una y se elige la de menor penalización.
  const invierte = (m: number, x: number, y: number) => [
    (x + y) % 2 === 0, y % 2 === 0, x % 3 === 0, (x + y) % 3 === 0,
    (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, ((x * y) % 2) + ((x * y) % 3) === 0,
    (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ][m]
  const aplicar = (m: number) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fijo[y][x] && invierte(m, x, y)) mod[y][x] = !mod[y][x] }
  const penalizacion = () => {
    let p = 0, oscuros = 0
    for (let a = 0; a < n; a++) {
      let runF = 1, runC = 1
      for (let b = 1; b < n; b++) {
        if (mod[a][b] === mod[a][b - 1]) { runF++; if (runF === 5) p += 3; else if (runF > 5) p++ } else runF = 1
        if (mod[b][a] === mod[b - 1][a]) { runC++; if (runC === 5) p += 3; else if (runC > 5) p++ } else runC = 1
      }
    }
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) {
      const c = mod[y][x]
      if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) p += 3
    }
    // Patrones parecidos a los de búsqueda (1:1:3:1:1 con margen claro).
    const patron = [true, false, true, true, true, false, true, false, false, false, false]
    const inv = [...patron].reverse()
    for (let a = 0; a < n; a++) for (let b = 0; b + 11 <= n; b++) {
      const fila = (q: boolean[]) => q.every((val, k) => mod[a][b + k] === val)
      const col = (q: boolean[]) => q.every((val, k) => mod[b + k][a] === val)
      if (fila(patron) || fila(inv)) p += 40
      if (col(patron) || col(inv)) p += 40
    }
    for (const fila of mod) for (const c of fila) if (c) oscuros++
    p += Math.floor(Math.abs(oscuros * 20 - n * n * 10) / (n * n)) * 10
    return p
  }
  let mejor = 0, minimo = Infinity
  for (let m = 0; m < 8; m++) {
    aplicar(m); formato(m)
    const p = penalizacion()
    if (p < minimo) { minimo = p; mejor = m }
    aplicar(m)
  }
  aplicar(mejor); formato(mejor)
  return mod
}

/** SVG del QR con zona de silencio de 4 módulos; un solo path. */
function qrSvg(texto: string): string {
  const m = qr(texto)
  const n = m.length, borde = 4
  let d = ''
  m.forEach((fila, y) => fila.forEach((osc, x) => { if (osc) d += `M${x + borde} ${y + borde}h1v1h-1z` }))
  return `<svg class="tl-demo-qr-svg" viewBox="0 0 ${n + borde * 2} ${n + borde * 2}" shape-rendering="crispEdges" role="img" aria-label="Código QR del panel del robot"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#0E1C26"/></svg>`
}

/* ------------------------------------------------------------------------- */

const render: Renderizador<'demo'> = (escena) => {
  const { modo, pedidos, planB } = escena.datos
  const url = modo === 'chat' ? PANEL : `${PANEL}?modo=${modo}`
  const visible = url.replace(/^https:\/\//, '').replace(/\/$/, '')
  const info = MODOS[modo]

  const el = document.createElement('div')
  el.className = `tl-demo modo-${modo}`
  el.innerHTML = `
    <div class="tl-demo-qr">
      <div class="tl-demo-qr-marco">${qrSvg(url)}</div>
      <a class="tl-demo-url" href="${esc(url)}" target="_blank" rel="noopener">${esc(visible)}</a>
    </div>
    <div class="tl-demo-lado">
      <div class="tl-demo-modo"><span class="tl-punto"></span><b>${info.nombre}</b><span>${info.texto} Se entra con la clave del equipo.</span></div>
      <section class="tl-demo-pedidos">
        <h3>${modo === 'chat' ? 'Pídaselo en voz alta' : modo === 'terminal' ? 'Órdenes para dictar' : 'Retos para el control'}</h3>
        <ol>${pedidos.map((p, i) => `<li><span class="n">${i + 1}</span><span class="${modo === 'terminal' ? 'tl-demo-cmd' : ''}">${esc(p)}</span></li>`).join('')}</ol>
      </section>
      <section class="tl-demo-planb">
        <span class="tl-demo-planb-etq"><span class="tl-punto"></span>Plan B si el robot no responde</span>
        <p>${esc(planB)}</p>
      </section>
    </div>`
  return { el }
}

export default render
