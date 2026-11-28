/**
 * Recorrido en navegador. Avanza con el teclado por todas las escenas y pasos,
 * falla con errores de consola o con elementos que se salen del lienzo de 1600x900,
 * y guarda capturas en e2e/capturas/.
 *
 * - index.html?taller=muestras: proyector con muestras.ts (una escena a la vez).
 * - index.html: proyector con taller.ts.
 * - galeria.html: rejilla con todas las muestras; se revisa cada lienzo en su último paso.
 *
 * Ganchos del motor (lego-0c): [data-lienzo] en cada lienzo, la escena viva con
 * [data-escena][data-paso], ArrowRight avanza, .entra/.saliendo durante la transición.
 */
import { test, expect, type Page } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { RAIZ, cargarTaller, type NombreTaller } from './talleres'

const CAPTURAS = join(RAIZ, 'e2e', 'capturas')
mkdirSync(CAPTURAS, { recursive: true })

interface Salida { selector: string; texto: string; lados: string }
interface Medida { lienzo: number; escena: string; salidas: Salida[]; recortes: Salida[]; diminutos: Salida[] }

/** Mide, en cada lienzo, qué elementos visibles quedan fuera o con texto recortado. */
async function medir(page: Page): Promise<Medida[]> {
  return page.evaluate(() => {
    const describir = (el: Element) => {
      const c = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : ''
      return el.tagName.toLowerCase() + c
    }
    const out: Medida[] = []
    document.querySelectorAll<HTMLElement>('[data-lienzo]').forEach((lienzo, idx) => {
      const L = lienzo.getBoundingClientRect()
      const escala = L.width / 1600 || 1
      const tol = 2 * escala
      const salidas: Salida[] = []
      const recortes: Salida[] = []
      for (const el of lienzo.querySelectorAll<HTMLElement>('*')) {
        if (el.closest('.saliendo')) continue
        if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
        const r = el.getBoundingClientRect()
        if (r.width < 1 || r.height < 1) continue
        let clip = { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
        for (let a = el.parentElement; a && a !== lienzo; a = a.parentElement) {
          const cs = getComputedStyle(a)
          if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
            const ar = a.getBoundingClientRect()
            clip = { left: Math.max(clip.left, ar.left), top: Math.max(clip.top, ar.top), right: Math.min(clip.right, ar.right), bottom: Math.min(clip.bottom, ar.bottom) }
          }
        }
        if (clip.right <= clip.left || clip.bottom <= clip.top) continue
        const lados: string[] = []
        if (clip.left < L.left - tol) lados.push(`izq ${Math.round((L.left - clip.left) / escala)}px`)
        if (clip.top < L.top - tol) lados.push(`arriba ${Math.round((L.top - clip.top) / escala)}px`)
        if (clip.right > L.right + tol) lados.push(`der ${Math.round((clip.right - L.right) / escala)}px`)
        if (clip.bottom > L.bottom + tol) lados.push(`abajo ${Math.round((clip.bottom - L.bottom) / escala)}px`)
        if (lados.length) salidas.push({ selector: describir(el), texto: (el.textContent ?? '').trim().slice(0, 60), lados: lados.join(', ') })
        const cs = getComputedStyle(el)
        // Cajas con overflow oculto o con scroll: lo que no cabe queda fuera de la vista del público.
        const oculta = ['hidden', 'clip', 'auto', 'scroll'].includes(cs.overflowX) || ['hidden', 'clip', 'auto', 'scroll'].includes(cs.overflowY)
        if (oculta && el.textContent?.trim() && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)) {
          recortes.push({ selector: describir(el), texto: el.textContent.trim().slice(0, 60), lados: `contenido ${el.scrollWidth}x${el.scrollHeight}, caja ${el.clientWidth}x${el.clientHeight}` })
        }
      }
      // Texto diminuto: menos de 16 px en coordenadas del lienzo de 1600x900 no se lee proyectado.
      const diminutos: Salida[] = []
      for (const el of lienzo.querySelectorAll<HTMLElement>('*')) {
        if (el.closest('.saliendo') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
        const propio = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())
        if (!propio) continue
        const tam = parseFloat(getComputedStyle(el).fontSize)
        if (tam < 16) diminutos.push({ selector: describir(el), texto: (el.textContent ?? '').trim().slice(0, 40), lados: `${tam}px` })
      }
      const esc = lienzo.querySelector<HTMLElement>('[data-escena]:not(.saliendo)')
      out.push({ lienzo: idx, escena: esc?.dataset.escena ?? '?', salidas: salidas.slice(0, 20), recortes: recortes.slice(0, 20), diminutos: diminutos.slice(0, 20) })
    })
    return out
  })
}

function vigilarErrores(page: Page): string[] {
  const errores: string[] = []
  page.on('console', (m) => { if (m.type() === 'error') errores.push(`console: ${m.text()} ${m.location().url ?? ''}`.trim()) })
  page.on('pageerror', (e) => errores.push(`pageerror: ${e.message}`))
  // ERR_ABORTED aparece cuando Vite recarga por cambios de otras sesiones: se ignora; se cuentan respuestas 4xx/5xx.
  page.on('response', (r) => { if (r.status() >= 400 && !/fonts\.g/.test(r.url())) errores.push(`http ${r.status()}: ${r.url()}`) })
  return errores
}

async function abrir(page: Page, url: string) {
  await page.goto(url, { waitUntil: 'load' })
  // presentador.html mantiene una conexión abierta y nunca llega a networkidle.
  if (!url.includes('presentador')) await page.waitForLoadState('networkidle').catch(() => {})
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(800)
}

/** Espera a que termine la transición de escena del proyector. */
async function quieto(page: Page) {
  await page.waitForFunction(() => !document.querySelector('[data-lienzo] .entra, [data-lienzo] .saliendo'), null, { timeout: 5000 }).catch(() => {})
  await page.waitForTimeout(250)
}

const fmt = (s: Salida[]) => s.map((x) => `${x.selector} (${x.lados}) "${x.texto}"`).join(' | ')

const PROYECTOR: { url: string; base: string; fuente: NombreTaller }[] = [
  { url: '/index.html?taller=muestras', base: 'muestras', fuente: 'muestras' },
  { url: '/index.html', base: 'taller', fuente: 'taller' },
]

for (const { url, base, fuente } of PROYECTOR) {
  test(`proyector recorre ${fuente}.ts`, async ({ page }, info) => {
    const taller = await cargarTaller(fuente)
    test.skip(!taller, `${fuente}.ts todavía no existe`)
    const vista = info.project.name.replace('navegador-', '')
    const errores = vigilarErrores(page)
    await abrir(page, url)
    await quieto(page)

    const secuencia = taller!.escenas.flatMap((e, k) => Array.from({ length: e.pasos + 1 }, (_, p) => ({ e, k, p })))
    const hallazgos: { escena: string; tipo: string; paso: number; salidas: Salida[]; recortes: Salida[]; diminutos: Salida[]; desfase?: string }[] = []
    let sinLienzo = false
    let recargas = 0

    for (let i = 0; i < secuencia.length; i++) {
      const { e, k, p } = secuencia[i]!
      const esperado = `${e.id}#${p}`
      const leer = () => page.evaluate(() => {
        const n = document.querySelector<HTMLElement>('[data-lienzo] [data-escena]:not(.saliendo)')
        return n ? `${n.dataset.escena}#${n.dataset.paso}` : 'ninguna'
      })
      let dom = 'ninguna'
      let medidas: Medida[] = []
      try {
        if (i > 0) {
          await page.keyboard.press('ArrowRight')
          await quieto(page)
        }
        dom = await leer()
        medidas = await medir(page)
      } catch {
        dom = 'recarga'
      }
      // Si Vite recargó la página (otra sesión guardó un archivo), se retoma por hash en el mismo punto.
      if (dom !== esperado && recargas < 20 && (dom === 'recarga' || page.url().split('#')[0] !== new URL(url, page.url()).href || dom === 'ninguna' || await page.evaluate(() => performance.getEntriesByType('navigation').length > 0 && performance.now() < 4000))) {
        recargas++
        await abrir(page, `${url}#${k + 1}/${p}`)
        await quieto(page)
        dom = await leer()
        medidas = await medir(page)
      }
      if (!medidas.length) sinLienzo = true
      const { salidas = [], recortes = [], diminutos = [] } = medidas[0] ?? {}
      if (salidas.length || recortes.length || diminutos.length || dom !== esperado) {
        hallazgos.push({ escena: e.id, tipo: e.datos.tipo, paso: p, salidas, recortes, diminutos, desfase: dom !== esperado ? `DOM ${dom}, esperado ${esperado}` : undefined })
      }
      if (p === 0 || p === e.pasos) {
        await page.screenshot({ path: join(CAPTURAS, `${base}-${vista}-${String(k + 1).padStart(2, '0')}-${e.id}-p${p}.png`) })
      }
    }

    writeFileSync(join(CAPTURAS, `hallazgos-${base}-${vista}.json`), JSON.stringify({ errores, sinLienzo, recargas, hallazgos }, null, 2))
    expect(sinLienzo, 'no se encontró [data-lienzo]').toBe(false)
    expect(errores, errores.join('\n')).toEqual([])
    const desfase = hallazgos.filter((h) => h.desfase).map((h) => h.desfase!)
    expect(desfase, desfase.join('\n')).toEqual([])
    const fuera = hallazgos.filter((h) => h.salidas.length).map((h) => `${h.escena} p${h.paso}: ${fmt(h.salidas)}`)
    expect(fuera, fuera.join('\n')).toEqual([])
    const ocultos = hallazgos.filter((h) => h.recortes.length).map((h) => `${h.escena} p${h.paso}: ${fmt(h.recortes)}`)
    expect.soft(ocultos, `contenido recortado o con scroll:\n${ocultos.join('\n')}`).toEqual([])
    const chicos = [...new Set(hallazgos.flatMap((h) => h.diminutos.map((d) => `${h.escena}: ${d.selector} ${d.lados} "${d.texto}"`)))]
    expect.soft(chicos, `texto menor a 16 px del lienzo:\n${chicos.join('\n')}`).toEqual([])
  })
}

test('galeria.html: todas las muestras en su último paso', async ({ page }, info) => {
  const taller = await cargarTaller('muestras')
  const vista = info.project.name.replace('navegador-', '')
  const errores = vigilarErrores(page)
  await abrir(page, '/galeria.html')
  await page.screenshot({ path: join(CAPTURAS, `galeria-${vista}-llegada.png`), fullPage: true })

  // Cada tarjeta hasta su último paso con el botón "siguiente".
  const tarjetas = page.locator('.ga-tarjeta')
  await expect(tarjetas).toHaveCount(taller!.escenas.length)
  for (let k = 0; k < taller!.escenas.length; k++) {
    const sig = tarjetas.nth(k).locator('[data-accion="siguiente"]')
    for (let p = 0; p < taller!.escenas[k]!.pasos; p++) await sig.click()
  }
  await page.waitForTimeout(1200)
  await page.screenshot({ path: join(CAPTURAS, `galeria-${vista}-final.png`), fullPage: true })

  const medidas = await medir(page)
  writeFileSync(join(CAPTURAS, `hallazgos-galeria-${vista}.json`), JSON.stringify({ errores, medidas: medidas.filter((m) => m.salidas.length || m.recortes.length || m.diminutos.length) }, null, 2))
  expect(errores, errores.join('\n')).toEqual([])
  const fuera = medidas.filter((m) => m.salidas.length).map((m) => `${m.escena}: ${fmt(m.salidas)}`)
  expect(fuera, fuera.join('\n')).toEqual([])
})

test('presentador.html recorre taller.ts', async ({ page }, info) => {
  const taller = await cargarTaller('taller')
  test.skip(!taller, 'taller.ts todavía no existe')
  const vista = info.project.name.replace('navegador-', '')
  const errores = vigilarErrores(page)
  await abrir(page, '/presentador.html')
  const total = taller!.escenas.reduce((s, e) => s + e.pasos + 1, 0)
  const desborde: string[] = []
  let k = 0
  let p = 0
  for (let n = 0; n < total; n++) {
    if (n > 0) {
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(300)
      if (p < taller!.escenas[k]!.pasos) p++
      else { k++; p = 0 }
    }
    const e = taller!.escenas[k]!
    // La página del presentador no debe tener scroll horizontal ni contenido fuera de la ventana.
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (ancho > 2) desborde.push(`${e.id} p${p}: scroll horizontal de ${ancho}px`)
    if (p === 0 || p === e.pasos) await page.screenshot({ path: join(CAPTURAS, `presentador-${vista}-${String(k + 1).padStart(2, '0')}-${e.id}-p${p}.png`) })
  }
  writeFileSync(join(CAPTURAS, `hallazgos-presentador-${vista}.json`), JSON.stringify({ errores, desborde }, null, 2))
  expect(errores, errores.join('\n')).toEqual([])
  expect(desborde, desborde.join('\n')).toEqual([])
})
