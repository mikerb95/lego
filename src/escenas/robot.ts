import type { Renderizador } from '../tipos'

/**
 * Anatomía del robot: dibujo SVG propio (hub con pantalla y parlante, cuatro
 * puertos de motor A a D y cuatro de sensor 1 a 4). Configuración real:
 * motores grandes con rueda en A y D, ultrasónico en 4; B y C dan error y
 * 1 a 3 están vacíos, así que se dibujan como siluetas punteadas. Cada paso
 * señala la parte `partes[n - 1]` y la ficha de la derecha la explica.
 */

type IdParte = 'hub' | 'pantalla' | 'motorA' | 'motorB' | 'motorC' | 'motorD' | 'sensor1' | 'sensor2' | 'sensor3' | 'sensor4' | 'parlante'

const ETIQUETA: Record<IdParte, string> = {
  hub: 'Hub', pantalla: 'Pantalla', parlante: 'Parlante',
  motorA: 'Puerto A', motorB: 'Puerto B', motorC: 'Puerto C', motorD: 'Puerto D',
  sensor1: 'Puerto 1', sensor2: 'Puerto 2', sensor3: 'Puerto 3', sensor4: 'Puerto 4',
}

/** Motor grande con rueda: caja, rueda y eje en cruz; el cable va al puerto del hub. */
function motor(id: IdParte, letra: string, x: number, y: number, cable: string): string {
  return `<g class="tl-robot-parte" data-parte="${id}">
    <path class="tl-robot-cable" d="${cable}"/>
    <rect class="tl-robot-forma" x="${x}" y="${y}" width="150" height="104" rx="22"/>
    <circle class="tl-robot-rueda" cx="${x + 56}" cy="${y + 52}" r="38"/>
    <circle class="tl-robot-llanta" cx="${x + 56}" cy="${y + 52}" r="22"/>
    <path class="tl-robot-eje" d="M${x + 56} ${y + 44}v16M${x + 48} ${y + 52}h16"/>
    <text class="tl-robot-letra" x="${x + 122}" y="${y + 62}">${letra}</text>
  </g>`
}

/** Puerto sin nada útil conectado: silueta punteada con su nombre. */
function vacio(id: IdParte, letra: string, x: number, y: number, w: number, h: number, nota: string): string {
  return `<g class="tl-robot-parte vacio" data-parte="${id}">
    <rect class="tl-robot-forma" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>
    <text class="tl-robot-letra chica" x="${x + w / 2}" y="${y + h / 2 - 2}" text-anchor="middle">${letra}</text>
    <text class="tl-robot-vacio" x="${x + w / 2}" y="${y + h / 2 + 20}" text-anchor="middle">${nota}</text>
  </g>`
}

/** Sensor ultrasónico: dos "ojos" grandes que miden la distancia con eco. */
function ultrasonico(id: IdParte, x: number, y: number, cable: string): string {
  return `<g class="tl-robot-parte" data-parte="${id}">
    <path class="tl-robot-cable" d="${cable}"/>
    <rect class="tl-robot-forma" x="${x}" y="${y}" width="160" height="78" rx="20"/>
    <circle class="tl-robot-lente" cx="${x + 44}" cy="${y + 39}" r="24"/>
    <circle class="tl-robot-lente" cx="${x + 116}" cy="${y + 39}" r="24"/>
    <circle class="tl-robot-iris" cx="${x + 44}" cy="${y + 39}" r="10"/>
    <circle class="tl-robot-iris" cx="${x + 116}" cy="${y + 39}" r="10"/>
    <text class="tl-robot-letra chica" x="${x + 80}" y="${y + 46}" text-anchor="middle">4</text>
    <path class="tl-robot-onda eco" d="M${x + 40} ${y - 10}q40 -18 80 0M${x + 24} ${y - 26}q56 -26 112 0"/>
  </g>`
}

function dibujo(): string {
  // Matriz de luces 5x5 con una carita.
  const encendidos = new Set([6, 8, 16, 17, 18, 15, 19])
  let luces = ''
  for (let i = 0; i < 25; i++) {
    const cx = 392 + (i % 5) * 29
    const cy = 196 + Math.floor(i / 5) * 29
    luces += `<rect class="tl-robot-luz${encendidos.has(i) ? ' on' : ''}" x="${cx}" y="${cy}" width="20" height="20" rx="5"/>`
  }
  let rejilla = ''
  for (let i = 0; i < 4; i++) rejilla += `<rect class="tl-robot-ranura" x="408" y="${372 + i * 13}" width="84" height="6" rx="3"/>`

  // Puertos: A y B a la izquierda, D y C a la derecha, 4 arriba, 1 a 3 abajo.
  const puertos = [
    [292, 214], [292, 374], [596, 214], [596, 374],
    [444, 142], [346, 446], [444, 446], [542, 446],
  ].map(([x, y]) => `<rect class="tl-robot-puerto" x="${x - 6}" y="${y - 6}" width="24" height="24" rx="5"/>`).join('')

  return `<svg class="tl-robot-svg" viewBox="44 8 812 574" role="img" aria-label="Robot LEGO: hub con pantalla y parlante, motores grandes en A y D, sensor ultrasónico en 4">
    ${motor('motorA', 'A', 60, 168, 'M210 220H300')}
    ${motor('motorD', 'D', 690, 168, 'M690 220H600')}
    ${vacio('motorB', 'B', 110, 340, 110, 80, 'error')}
    ${vacio('motorC', 'C', 680, 340, 110, 80, 'error')}
    ${ultrasonico('sensor4', 370, 52, 'M450 130V150')}
    ${vacio('sensor1', '1', 306, 504, 92, 70, 'vacío')}
    ${vacio('sensor2', '2', 404, 504, 92, 70, 'vacío')}
    ${vacio('sensor3', '3', 502, 504, 92, 70, 'vacío')}
    <g class="tl-robot-parte" data-parte="hub">
      <rect class="tl-robot-forma tl-robot-cuerpo" x="300" y="150" width="300" height="300" rx="38"/>
      ${puertos}
    </g>
    <g class="tl-robot-parte" data-parte="pantalla">
      <rect class="tl-robot-forma tl-robot-marco" x="378" y="182" width="144" height="144" rx="16"/>
      ${luces}
    </g>
    <g class="tl-robot-parte" data-parte="parlante">
      <rect class="tl-robot-forma tl-robot-marco" x="396" y="360" width="108" height="64" rx="14"/>
      ${rejilla}
      <path class="tl-robot-onda" d="M520 372q14 20 0 40M536 362q24 30 0 60"/>
    </g>
  </svg>`
}

const render: Renderizador<'robot'> = (escena) => {
  const { partes } = escena.datos
  const el = document.createElement('div')
  el.className = 'tl-robot'
  el.innerHTML = `
    <div class="tl-robot-lamina">${dibujo()}</div>
    <aside class="tl-robot-lado">
      <div class="tl-robot-ficha" aria-live="polite">
        <span class="tl-robot-ficha-etq"></span>
        <h3 class="tl-robot-ficha-tit"></h3>
        <p class="tl-robot-ficha-txt"></p>
      </div>
      <ol class="tl-robot-lista">
        ${partes.map((p, i) => `<li data-i="${i}"><span class="tl-robot-punto"></span><span class="tl-robot-lista-etq">${ETIQUETA[p.id]}</span><span>${p.titulo}</span></li>`).join('')}
      </ol>
    </aside>`

  const svg = el.querySelector('svg') as SVGSVGElement
  const ficha = el.querySelector('.tl-robot-ficha') as HTMLElement
  const etq = el.querySelector('.tl-robot-ficha-etq') as HTMLElement
  const tit = el.querySelector('.tl-robot-ficha-tit') as HTMLElement
  const txt = el.querySelector('.tl-robot-ficha-txt') as HTMLElement
  const items = [...el.querySelectorAll<HTMLLIElement>('.tl-robot-lista li')]

  function paso(n: number) {
    const k = Math.max(0, Math.min(n, partes.length))
    const actual = k > 0 ? partes[k - 1] : null
    const vistas = new Set(partes.slice(0, k).map((p) => p.id))
    svg.classList.toggle('señalando', !!actual)
    svg.querySelectorAll<SVGGElement>('.tl-robot-parte').forEach((g) => {
      const id = g.dataset.parte as IdParte
      g.classList.toggle('activa', actual?.id === id)
      g.classList.toggle('vista', vistas.has(id) && actual?.id !== id)
    })
    items.forEach((li, i) => {
      li.classList.toggle('activa', i === k - 1)
      li.classList.toggle('hecha', i < k - 1)
    })
    if (actual) {
      ficha.classList.remove('vacia')
      etq.textContent = ETIQUETA[actual.id]
      tit.textContent = actual.titulo
      txt.textContent = actual.texto
      ficha.classList.remove('entra')
      void ficha.offsetWidth
      ficha.classList.add('entra')
    } else {
      ficha.classList.add('vacia')
      etq.textContent = 'El robot'
      tit.textContent = `${partes.length} piezas que vamos a recorrer`
      txt.textContent = 'Un hub que piensa, motores que mueven y sensores que miran.'
    }
  }

  return { el, paso }
}

export default render
