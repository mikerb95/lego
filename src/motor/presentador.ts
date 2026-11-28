/**
 * Vista de presentador (presentador.html). Pantalla del portátil: escena
 * actual y siguiente en miniatura, notas (resalta la del paso actual),
 * "si preguntan" plegado, apuntes técnicos y cronómetros contra los minutos
 * planeados. Lleva su propia copia de la posición y se sincroniza con el
 * proyector por BroadcastChannel en ambos sentidos.
 */
import type { Contexto } from '../tipos'
import { canal, cargarTaller, direccionTecla, el, lienzoEscalado, mover, pasosDe, reloj } from './comun'
import { montarEscena, type Montada } from './registro'

const { taller, deprueba } = cargarTaller()
const ctx: Contexto = { taller, presentador: true }
const total = taller.escenas.length
const CLAVE_INICIO = 'lego-taller-inicio'

// Minuto planeado en que empieza cada escena.
const inicios: number[] = []
taller.escenas.reduce((a, e, k) => ((inicios[k] = a), a + e.minutos), 0)
const minutosPlan = taller.minutosTotales || taller.escenas.reduce((a, e) => a + e.minutos, 0)

const app = document.getElementById('app')!
app.className = 'pr'
app.innerHTML = `
  <header class="pr-top">
    <div class="pr-id">
      <span class="pr-kicker">Presentador</span>
      <h1></h1>
    </div>
    <div class="pr-relojes">
      <div><span>Total</span><b data-total>00:00</b><small data-plan-total></small></div>
      <div><span>En escena</span><b data-escena>00:00</b><small data-plan-escena></small></div>
      <div><span>Ritmo</span><b data-ritmo>-</b><small data-ritmo-txt></small></div>
    </div>
    <div class="pr-acciones">
      <button class="pr-btn sec" data-iniciar>Iniciar cronómetro</button>
      <button class="pr-btn sec" data-anterior aria-label="Anterior">Anterior</button>
      <button class="pr-btn" data-siguiente aria-label="Siguiente">Siguiente</button>
    </div>
  </header>
  <p class="pr-aviso" data-aviso hidden></p>
  <main class="pr-main">
    <section class="pr-col">
      <div class="pr-mini pr-mini-actual" data-mini-actual></div>
      <div class="pr-sig">
        <div class="pr-mini pr-mini-sig" data-mini-sig></div>
        <div class="pr-sig-txt">
          <span class="pr-etq">Siguiente</span>
          <b data-sig-titulo></b>
          <small data-sig-meta></small>
        </div>
      </div>
      <ol class="pr-bloques" data-bloques></ol>
    </section>
    <section class="pr-col pr-texto">
      <div class="pr-cab">
        <span class="pr-kicker" data-kicker></span>
        <h2 data-titulo></h2>
        <p class="pr-meta" data-meta></p>
      </div>
      <ol class="pr-notas" data-notas></ol>
      <div class="pr-caja" data-preguntan hidden>
        <h3>Si preguntan</h3>
        <div data-preguntan-lista></div>
      </div>
      <div class="pr-caja" data-tecnico hidden>
        <h3>Técnico</h3>
        <ul data-tecnico-lista></ul>
      </div>
    </section>
  </main>`

/**
 * Marcas mínimas en notas, siPreguntan y técnico: `código` y **negrita**.
 * Se arman nodos de texto (nunca innerHTML), así que el contenido no puede
 * inyectar HTML. Dentro del código no se interpretan asteriscos.
 */
function marcas(texto: string): Node[] {
  const nodos: Node[] = []
  texto.split(/(`[^`\n]+`)/).forEach((trozo) => {
    if (/^`[^`\n]+`$/.test(trozo)) return void nodos.push(el('code', 'pr-code', trozo.slice(1, -1)))
    trozo.split(/(\*\*[^*\n]+?\*\*)/).forEach((t) => {
      if (/^\*\*[^*\n]+?\*\*$/.test(t)) nodos.push(el('strong', '', t.slice(2, -2)))
      else if (t) nodos.push(document.createTextNode(t))
    })
  })
  return nodos
}

const $ = <T extends HTMLElement = HTMLElement>(s: string) => app.querySelector<T>(s)!
$('h1').textContent = taller.titulo
if (deprueba) {
  $('[data-aviso]').hidden = false
  $('[data-aviso]').textContent = 'Taller de prueba del motor: todavía no existe src/contenido/taller.ts.'
}

const lienzoActual = lienzoEscalado($('[data-mini-actual]'))
const lienzoSig = lienzoEscalado($('[data-mini-sig]'))

let i = 0
let paso = 0
let llegada = Date.now()
let inicio = Number(localStorage.getItem(CLAVE_INICIO) || 0)
let miniActual: { k: number; m: Montada } | null = null
let miniSig: { k: number; m: Montada } | null = null

const montarMini = (lienzo: HTMLElement, k: number, previo: { k: number; m: Montada } | null) => {
  if (previo?.k === k) return previo
  previo?.m.salir()
  lienzo.replaceChildren()
  if (k >= total) {
    lienzo.append(el('div', 'pr-fin', 'Fin del taller'))
    return null
  }
  const m = montarEscena(taller.escenas[k]!, ctx)
  lienzo.append(m.el)
  m.paso(0, false)
  return { k, m }
}

function pintar() {
  const e = taller.escenas[i]!
  const n = pasosDe(e)
  miniActual = montarMini(lienzoActual, i, miniActual)
  miniActual?.m.paso(paso, false)
  miniSig = montarMini(lienzoSig, i + 1, miniSig)

  $('[data-kicker]').textContent = e.kicker
  $('[data-titulo]').textContent = e.titulo
  $('[data-meta]').textContent = `Escena ${i + 1} de ${total} · ${n ? `paso ${paso} de ${n}` : 'sin pasos'} · ${e.minutos} min planeados · ${e.datos.tipo}`

  const notas = $('[data-notas]')
  const alineadas = e.notas.length === n + 1
  notas.replaceChildren(
    ...e.notas.map((t, k) => {
      const li = el('li', alineadas ? (k < paso ? 'ya' : k === paso ? 'ahora' : '') : '')
      li.append(...marcas(t))
      return li
    }),
  )
  notas.querySelector('.ahora')?.scrollIntoView({ block: 'nearest' })

  const sp = e.siPreguntan ?? []
  $('[data-preguntan]').hidden = !sp.length
  $('[data-preguntan-lista]').replaceChildren(
    ...sp.map(({ p, r }) => {
      const det = el('details')
      const sum = el('summary')
      sum.append(...marcas(p))
      const res = el('p')
      res.append(...marcas(r))
      det.append(sum, res)
      return det
    }),
  )

  const tec = e.tecnico ?? []
  $('[data-tecnico]').hidden = !tec.length
  $('[data-tecnico-lista]').replaceChildren(
    ...tec.map(({ termino, texto }) => {
      const li = el('li')
      if (termino) li.append(el('b', '', `${termino}: `))
      li.append(...marcas(texto))
      return li
    }),
  )

  const sig = taller.escenas[i + 1]
  $('[data-sig-titulo]').textContent = sig ? sig.titulo : 'Fin del taller'
  $('[data-sig-meta]').textContent = sig ? `${sig.kicker} · ${sig.minutos} min` : ''

  const nb = taller.bloques.findIndex((b) => b.id === e.bloque)
  $('[data-bloques]').replaceChildren(
    ...taller.bloques.map((b, k) => {
      const li = el('li', k === nb ? 'on' : k < nb ? 'hecho' : '')
      li.append(el('span', '', b.titulo), el('span', '', `${b.minutos} min`))
      return li
    }),
  )
  $('[data-plan-escena]').textContent = `de ${e.minutos} min`
  $('[data-plan-total]').textContent = `de ${minutosPlan} min`
  relojes()
}

function relojes() {
  const e = taller.escenas[i]!
  const ahora = Date.now()
  const enEscena = ahora - llegada
  const bEsc = $('[data-escena]')
  bEsc.textContent = reloj(enEscena)
  bEsc.classList.toggle('tarde', enEscena > e.minutos * 60000)
  const bTot = $('[data-total]')
  const bRit = $('[data-ritmo]')
  if (!inicio) {
    bTot.textContent = '00:00'
    bRit.textContent = '-'
    bRit.className = ''
    $('[data-ritmo-txt]').textContent = 'sin iniciar'
    return
  }
  const transcurrido = ahora - inicio
  bTot.textContent = reloj(transcurrido)
  bTot.classList.toggle('tarde', transcurrido > minutosPlan * 60000)
  // Ritmo: dónde debería ir el reloj según el plan (inicio de esta escena,
  // más lo que va de ella sin pasar de sus minutos) contra el real.
  const plan = (inicios[i]! + Math.min(e.minutos, enEscena / 60000)) * 60000
  const dif = transcurrido - plan
  const min = Math.round(Math.abs(dif) / 60000)
  bRit.textContent = min === 0 ? 'al día' : `${dif > 0 ? '+' : '-'}${min} min`
  bRit.className = min === 0 ? 'antes' : dif > 0 ? 'tarde' : 'antes'
  $('[data-ritmo-txt]').textContent = min === 0 ? 'según el plan' : dif > 0 ? 'atrasado' : 'adelantado'
}
setInterval(relojes, 500)

const avisar = canal((m) => {
  if (m.tipo !== 'ir') return
  if (m.i !== i) llegada = Date.now()
  i = Math.max(0, Math.min(total - 1, m.i))
  paso = m.paso
  pintar()
})

function ir(k: number, p: number) {
  k = Math.max(0, Math.min(total - 1, k))
  p = Math.max(0, Math.min(pasosDe(taller.escenas[k]!), p))
  if (k !== i) llegada = Date.now()
  i = k
  paso = p
  pintar()
  avisar({ tipo: 'ir', i, paso })
}

const avanzar = (d: 1 | -1) => {
  const [k, p] = mover(taller, i, paso, d)
  ir(k, p)
}

$('[data-siguiente]').addEventListener('click', () => avanzar(1))
$('[data-anterior]').addEventListener('click', () => avanzar(-1))
const btnIniciar = $('[data-iniciar]')
const pintarIniciar = () => (btnIniciar.textContent = inicio ? 'Reiniciar cronómetro' : 'Iniciar cronómetro')
btnIniciar.addEventListener('click', () => {
  inicio = Date.now()
  llegada = inicio
  localStorage.setItem(CLAVE_INICIO, String(inicio))
  pintarIniciar()
  relojes()
})
pintarIniciar()

addEventListener('keydown', (ev) => {
  const d = direccionTecla(ev)
  if (d) {
    ev.preventDefault()
    avanzar(d)
  } else if (ev.key === 'Home' && !ev.ctrlKey) ir(0, 0)
  else if (ev.key === 'End' && !ev.ctrlKey) ir(total - 1, 0)
})

pintar()
avisar({ tipo: 'hola' })
