/**
 * Reglas estáticas: contenido de taller.ts y muestras.ts, y estilo de los archivos.
 * No necesita navegador.
 */
import { test, expect } from '@playwright/test'
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join, relative, extname } from 'node:path'
import { RAIZ, FUENTES, TIPOS, cargarTaller, pasosEsperados, type NombreTaller } from './talleres'

for (const nombre of Object.keys(FUENTES) as NombreTaller[]) {
  test.describe(`contenido ${FUENTES[nombre]}`, () => {
    test('existe y exporta un Taller', async () => {
      const t = await cargarTaller(nombre)
      test.skip(!t && nombre === 'taller', 'taller.ts todavía no existe (lego-c9)')
      expect(t, `${FUENTES[nombre]} no existe`).toBeTruthy()
      expect(t!.escenas.length).toBeGreaterThan(0)
    })

    test('notas.length === pasos + 1 y los pasos cuadran por tipo', async () => {
      const t = await cargarTaller(nombre)
      test.skip(!t, 'archivo pendiente')
      const errores: string[] = []
      for (const e of t!.escenas) {
        const esperado = pasosEsperados(e.datos)
        if (e.pasos !== esperado) errores.push(`${e.id} (${e.datos.tipo}): pasos=${e.pasos}, se esperaba ${esperado}`)
        if (e.notas.length !== e.pasos + 1) errores.push(`${e.id}: notas=${e.notas.length}, se esperaban ${e.pasos + 1}`)
        e.notas.forEach((n, i) => { if (!n.trim()) errores.push(`${e.id}: nota ${i} vacía`) })
      }
      expect(errores, errores.join('\n')).toEqual([])
    })

    test('la suma de minutos se acerca a minutosTotales', async () => {
      const t = await cargarTaller(nombre)
      test.skip(!t, 'archivo pendiente')
      const escenas = t!.escenas.reduce((s, e) => s + e.minutos, 0)
      const bloques = t!.bloques.reduce((s, b) => s + b.minutos, 0)
      const tolerancia = Math.max(t!.minutosTotales <= 20 ? 1 : 5, t!.minutosTotales * 0.1)
      expect(Math.abs(escenas - t!.minutosTotales), `escenas suman ${escenas} min, minutosTotales=${t!.minutosTotales}`).toBeLessThanOrEqual(tolerancia)
      expect(Math.abs(bloques - t!.minutosTotales), `bloques suman ${bloques} min, minutosTotales=${t!.minutosTotales}`).toBeLessThanOrEqual(tolerancia)
    })

    test('ids únicos, bloques válidos y datos coherentes', async () => {
      const t = await cargarTaller(nombre)
      test.skip(!t, 'archivo pendiente')
      const errores: string[] = []
      const ids = new Set<string>()
      const bloques = new Set(t!.bloques.map((b) => b.id))
      for (const e of t!.escenas) {
        if (ids.has(e.id)) errores.push(`id repetido: ${e.id}`)
        ids.add(e.id)
        if (!bloques.has(e.bloque)) errores.push(`${e.id}: bloque "${e.bloque}" no existe`)
        const d = e.datos
        if (d.tipo === 'voto' && d.correcta && !d.opciones.some((o) => o.id === d.correcta)) errores.push(`${e.id}: correcta "${d.correcta}" no está en opciones`)
        if (d.tipo === 'simulador') {
          const { columnas, filas } = d.cuadricula ?? { columnas: 6, filas: 4 }
          const dentro = (p: { x: number; y: number }) => p.x >= 0 && p.y >= 0 && p.x < columnas && p.y < filas
          if (d.inicio && !dentro(d.inicio)) errores.push(`${e.id}: inicio fuera de la cuadrícula`)
          if (d.meta && !dentro(d.meta)) errores.push(`${e.id}: meta fuera de la cuadrícula`)
          d.obstaculos?.forEach((o) => { if (!dentro(o)) errores.push(`${e.id}: obstáculo (${o.x},${o.y}) fuera`) })
        }
      }
      expect(errores, errores.join('\n')).toEqual([])
    })
  })
}

test('taller.ts es la exposición corta: sin voto, reto, agenda ni descanso, sin siPreguntan, unos 10 min', async () => {
  const t = await cargarTaller('taller')
  test.skip(!t, 'archivo pendiente')
  const prohibidos = ['voto', 'reto', 'agenda', 'descanso']
  const errores: string[] = []
  for (const e of t!.escenas) {
    if (prohibidos.includes(e.datos.tipo)) errores.push(`${e.id}: tipo ${e.datos.tipo} no va en la exposición corta`)
    if (e.siPreguntan?.length) errores.push(`${e.id}: tiene siPreguntan`)
  }
  if (t!.minutosTotales < 7 || t!.minutosTotales > 13) errores.push(`minutosTotales=${t!.minutosTotales}, se esperaba alrededor de 10`)
  if (t!.escenas.length < 8 || t!.escenas.length > 11) errores.push(`${t!.escenas.length} escenas, se esperaban 9 o 10`)
  expect(errores, errores.join('\n')).toEqual([])
})

test('muestras.ts tiene una escena de cada tipo', async () => {
  const t = await cargarTaller('muestras')
  const tipos = t!.escenas.map((e) => e.datos.tipo)
  for (const tipo of TIPOS) expect(tipos, `falta el tipo ${tipo}`).toContain(tipo)
})

/* ---------- Reglas de estilo sobre archivos ---------- */

const IGNORAR = new Set(['node_modules', 'dist', '.resultados', 'capturas'])
const TEXTO = new Set(['.ts', '.js', '.css', '.html', '.md', '.json', '.svg'])

function archivos(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const n of readdirSync(dir)) {
    if (IGNORAR.has(n)) continue
    const p = join(dir, n)
    if (statSync(p).isDirectory()) out.push(...archivos(p))
    else if (TEXTO.has(extname(n))) out.push(p)
  }
  return out
}

function buscar(lista: string[], re: RegExp): string[] {
  const hallados: string[] = []
  for (const f of lista) {
    readFileSync(f, 'utf8').split('\n').forEach((linea, i) => {
      if (re.test(linea)) hallados.push(`${relative(RAIZ, f)}:${i + 1}  ${linea.trim().slice(0, 120)}`)
    })
  }
  return hallados
}

const E2E = join(RAIZ, 'e2e')
const raizHtml = readdirSync(RAIZ).filter((n) => n.endsWith('.html')).map((n) => join(RAIZ, n))
const todos = [...archivos(join(RAIZ, 'src')), ...archivos(join(RAIZ, 'docs')), ...archivos(E2E), ...raizHtml]
const css = todos.filter((f) => f.endsWith('.css'))
const codigo = todos.filter((f) => /\.(ts|js|html)$/.test(f) && !f.startsWith(E2E))

/* Los caracteres prohibidos se arman por código para que este archivo no los contenga. */
const GUIONES = new RegExp('[' + String.fromCharCode(0x2014, 0x2013) + ']')

test('sin em dash ni en dash en src, docs, e2e ni html', () => {
  const h = buscar(todos, GUIONES)
  expect(h, h.join('\n')).toEqual([])
})

test('sin border-left en los CSS ni en estilos en línea', () => {
  const h = [...buscar(css, /border-left\s*:/i), ...buscar(codigo, /border-left\s*:|borderLeft\s*[:=]/)]
  expect(h, h.join('\n')).toEqual([])
})

test('sin cursiva (font-style: italic, fontStyle, <i>, <em>)', () => {
  const h = [
    ...buscar(css, /font-style\s*:\s*italic/i),
    ...buscar(codigo, /font-style\s*:\s*italic|fontStyle\s*[:=]\s*['"]italic|<(i|em)[\s>]/i),
  ]
  expect(h, h.join('\n')).toEqual([])
})
