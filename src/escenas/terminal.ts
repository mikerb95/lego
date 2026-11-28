import type { Renderizador } from '../tipos'

/**
 * Terminal animada con el aspecto de la terminal del panel del robot.
 * Cada paso teclea `lineas[n - 1].cmd` y, al terminar, muestra su salida
 * (simulada: esta escena nunca habla con el robot). Hacia atrás, o en las
 * miniaturas del presentador, se pinta todo de una vez sin animación.
 */

const PROMPT = 'equipo@robot$'
const MS_TECLA = 38
const MS_ANTES_SALIDA = 260

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))

/** Clase de color por línea de salida, igual que el panel: error en rojo,
 *  ayuda en amarillo, cierre "listo (n órdenes)" en gris, el resto celeste. */
function salidaHtml(cmd: string, salida: string): string {
  const ayuda = /^(ayuda|help|\?)$/i.test(cmd.trim())
  return salida.split('\n').map((l) => {
    const cls = /^\s*(error|✗)/i.test(l) ? 'error' : /^\s*listo\b/i.test(l) ? 'fin' : ayuda ? 'ayuda' : 'salida'
    // Solo se corta en los separadores (" · " o dos espacios): "motor grande" nunca se parte.
    const trozos = l.split(/( · |\s{2,})/).map((t, i) => i % 2 ? `${esc(t)}<wbr>` : `<span class="tl-terminal-nw">${esc(t)}</span>`).join('')
    return `<div class="${cls}">${trozos || '&nbsp;'}</div>`
  }).join('')
}

const render: Renderizador<'terminal'> = (escena, ctx) => {
  const { lineas } = escena.datos
  const conNotas = lineas.some((l) => l.nota)
  const reducido = ctx.presentador || matchMedia('(prefers-reduced-motion: reduce)').matches

  const el = document.createElement('div')
  el.className = `tl-terminal${conNotas ? ' con-notas' : ''}`
  el.innerHTML = `
    <div class="tl-terminal-ventana">
      <div class="tl-terminal-barra">
        <b>Terminal del robot</b>
        <span class="tl-terminal-sim">simulación</span>
        <span class="tl-terminal-parar">PARAR</span>
      </div>
      <div class="tl-terminal-salida" role="log" aria-live="polite"></div>
      <div class="tl-terminal-linea"><span class="tl-terminal-pr">${PROMPT}</span><span class="tl-terminal-escribe"></span><span class="tl-terminal-cursor"></span></div>
    </div>
    ${conNotas ? `<aside class="tl-terminal-notas">${lineas.map((l, i) => l.nota ? `<div class="tl-terminal-nota" data-i="${i}"><span class="tl-ficha t1">${esc(l.cmd.length > 22 ? l.cmd.split(/[\s:]+/)[0] : l.cmd)}</span><p>${esc(l.nota)}</p></div>` : '').join('')}</aside>` : ''}`

  const salida = el.querySelector('.tl-terminal-salida') as HTMLElement
  const escribe = el.querySelector('.tl-terminal-escribe') as HTMLElement
  const notas = [...el.querySelectorAll<HTMLElement>('.tl-terminal-nota')]
  let timer: number | undefined
  let anterior = 0

  const parar = () => { if (timer !== undefined) { clearTimeout(timer); timer = undefined } }

  function bloque(i: number, conSalida: boolean): HTMLElement {
    const l = lineas[i]
    const d = document.createElement('div')
    d.className = 'tl-terminal-bloque'
    d.innerHTML = `<div class="cmd"><span class="tl-terminal-pr">${PROMPT}</span> <span class="txt">${esc(l.cmd)}</span></div>`
      + (conSalida && l.salida ? salidaHtml(l.cmd, l.salida) : '')
    return d
  }

  function pintarNotas(k: number) {
    notas.forEach((n) => {
      const i = Number(n.dataset.i)
      n.classList.toggle('activa', i === k - 1)
      n.classList.toggle('vista', i < k - 1)
    })
  }

  function paso(n: number) {
    const k = Math.max(0, Math.min(n, lineas.length))
    parar()
    salida.replaceChildren()
    escribe.textContent = ''
    pintarNotas(k)
    const anima = !reducido && k > 0 && k === anterior + 1
    const hasta = anima ? k - 1 : k
    if (hasta === 0) {
      const d = document.createElement('div')
      d.className = 'fin'
      d.textContent = 'Terminal del robot. Escribe ayuda para ver los comandos.'
      salida.append(d)
    }
    for (let i = 0; i < hasta; i++) salida.append(bloque(i, true))
    anterior = k
    if (!anima) { salida.scrollTop = salida.scrollHeight; return }

    // Tecleo del comando nuevo en la línea de entrada; luego pasa al registro con su salida.
    const cmd = lineas[k - 1].cmd
    let c = 0
    el.classList.add('tecleando')
    const tecla = () => {
      c++
      escribe.textContent = cmd.slice(0, c)
      if (c < cmd.length) { timer = window.setTimeout(tecla, MS_TECLA + (cmd[c] === ' ' ? 40 : 0)); return }
      timer = window.setTimeout(() => {
        escribe.textContent = ''
        el.classList.remove('tecleando')
        const b = bloque(k - 1, true)
        b.classList.add('nuevo')
        salida.append(b)
        salida.scrollTop = salida.scrollHeight
        timer = undefined
      }, MS_ANTES_SALIDA)
    }
    timer = window.setTimeout(tecla, 220)
  }

  return { el, paso, salir: parar }
}

export default render
