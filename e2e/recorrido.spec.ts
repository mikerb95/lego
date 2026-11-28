/**
 * Recorrido en navegador de index.html (taller.ts) y galeria.html (muestras.ts):
 * avanza por todas las escenas y pasos con el teclado, falla con errores de consola
 * o con elementos que se salen del lienzo de 1600x900, y guarda capturas.
 *
 * Ganchos esperados del motor (lego-0c): lienzo con [data-lienzo], escena con
 * [data-escena][data-paso], ArrowRight avanza. Si no están, se usan respaldos.
 */
import { test, expect, type Page } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { RAIZ, cargarTaller, type NombreTaller } from './talleres'

const CAPTURAS = join(RAIZ, 'e2e', 'capturas')
mkdirSync(CAPTURAS, { recursive: true })

const PAGINAS: { html: string; fuente: NombreTaller }[] = [
  { html: 'galeria.html', fuente: 'muestras' },
  { html: 'index.html', fuente: 'taller' },
]

interface Salida { selector: string; texto: string; lados: string }

/** Revisa en el navegador qué elementos visibles quedan fuera del lienzo. */
async function medirSalidas(page: Page): Promise<{ hayLienzo: boolean; salidas: Salida[]; recortes: Salida[] }> {
  return page.evaluate(() => {
    const buscarLienzo = (): HTMLElement | null => {
      const marcado = document.querySelector<HTMLElement>('[data-lienzo]')
      if (marcado) return marcado
      return [...document.querySelectorAll<HTMLElement>('body *')].find((el) => el.offsetWidth === 1600 && el.offsetHeight === 900) ?? null
    }
    const lienzo = buscarLienzo()
    if (!lienzo) return { hayLienzo: false, salidas: [], recortes: [] }
    const L = lienzo.getBoundingClientRect()
    const escala = L.width / 1600 || 1
    const tol = 2 * escala
    const describir = (el: Element) => {
      const c = typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : ''
      return el.tagName.toLowerCase() + c
    }
    const salidas: Salida[] = []
    const recortes: Salida[] = []
    for (const el of lienzo.querySelectorAll<HTMLElement>('*')) {
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      let r = el.getBoundingClientRect()
      if (r.width < 1 || r.height < 1) continue
      // Aplicar el recorte de los ancestros con overflow distinto de visible.
      let a = el.parentElement
      let clip = { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
      while (a && a !== lienzo) {
        const cs = getComputedStyle(a)
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
          const ar = a.getBoundingClientRect()
          clip = { left: Math.max(clip.left, ar.left), top: Math.max(clip.top, ar.top), right: Math.min(clip.right, ar.right), bottom: Math.min(clip.bottom, ar.bottom) }
        }
        a = a.parentElement
      }
      if (clip.right <= clip.left || clip.bottom <= clip.top) continue
      const lados: string[] = []
      if (clip.left < L.left - tol) lados.push(`izq ${Math.round((L.left - clip.left) / escala)}px`)
      if (clip.top < L.top - tol) lados.push(`arriba ${Math.round((L.top - clip.top) / escala)}px`)
      if (clip.right > L.right + tol) lados.push(`der ${Math.round((clip.right - L.right) / escala)}px`)
      if (clip.bottom > L.bottom + tol) lados.push(`abajo ${Math.round((clip.bottom - L.bottom) / escala)}px`)
      if (lados.length) salidas.push({ selector: describir(el), texto: (el.textContent ?? '').trim().slice(0, 60), lados: lados.join(', ') })
      // Texto recortado dentro de una caja con overflow oculto.
      const cs = getComputedStyle(el)
      if ((cs.overflowX === 'hidden' || cs.overflowY === 'hidden' || cs.overflowX === 'clip' || cs.overflowY === 'clip') && el.textContent?.trim()) {
        if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) {
          recortes.push({ selector: describir(el), texto: el.textContent.trim().slice(0, 60), lados: `scroll ${el.scrollWidth}x${el.scrollHeight} vs ${el.clientWidth}x${el.clientHeight}` })
        }
      }
    }
    return { hayLienzo: true, salidas: salidas.slice(0, 30), recortes: recortes.slice(0, 30) }
  })
}

for (const { html, fuente } of PAGINAS) {
  test(`recorre ${html}`, async ({ page }, info) => {
    const taller = await cargarTaller(fuente)
    test.skip(!taller, `${fuente}.ts todavía no existe`)
    const vista = info.project.name.replace('navegador-', '')
    const base = html.replace('.html', '')

    const errores: string[] = []
    page.on('console', (m) => { if (m.type() === 'error') errores.push(`console: ${m.text()}`) })
    page.on('pageerror', (e) => errores.push(`pageerror: ${e.message}`))
    page.on('requestfailed', (r) => { if (!r.url().includes('fonts.g')) errores.push(`request: ${r.url()} ${r.failure()?.errorText}`) })

    await page.goto(`/${html}`)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(600)

    // Secuencia esperada de (escena, paso) a partir de los datos.
    const secuencia = taller!.escenas.flatMap((e) => Array.from({ length: e.pasos + 1 }, (_, p) => ({ e, p })))
    const hallazgos: { escena: string; tipo: string; paso: number; salidas: Salida[]; recortes: Salida[]; dom?: string }[] = []
    let sinLienzo = false

    for (let i = 0; i < secuencia.length; i++) {
      const { e, p } = secuencia[i]
      if (i > 0) {
        await page.keyboard.press('ArrowRight')
        await page.waitForTimeout(p === 0 ? 700 : 350)
      }
      const dom = await page.evaluate(() => {
        const n = document.querySelector<HTMLElement>('[data-escena]')
        return n ? `${n.dataset.escena}#${n.dataset.paso ?? '?'}` : undefined
      })
      const { hayLienzo, salidas, recortes } = await medirSalidas(page)
      if (!hayLienzo) sinLienzo = true
      const esperadoDom = `${e.id}#${p}`
      if (salidas.length || recortes.length || (dom && dom !== esperadoDom)) {
        hallazgos.push({ escena: e.id, tipo: e.datos.tipo, paso: p, salidas, recortes, dom: dom && dom !== esperadoDom ? `DOM dice ${dom}, se esperaba ${esperadoDom}` : undefined })
      }
      const ultimo = p === e.pasos
      if (p === 0 || ultimo) {
        const n = String(taller!.escenas.indexOf(e) + 1).padStart(2, '0')
        await page.screenshot({ path: join(CAPTURAS, `${base}-${vista}-${n}-${e.id}-p${p}.png`) })
      }
    }

    writeFileSync(join(CAPTURAS, `hallazgos-${base}-${vista}.json`), JSON.stringify({ errores, sinLienzo, hallazgos }, null, 2))

    expect(sinLienzo, 'no se encontró el lienzo de 1600x900 ([data-lienzo])').toBe(false)
    expect(errores, errores.join('\n')).toEqual([])
    const fuera = hallazgos.filter((h) => h.salidas.length).map((h) => `${h.escena} p${h.paso}: ${h.salidas.map((s) => `${s.selector} (${s.lados}) "${s.texto}"`).join(' | ')}`)
    expect(fuera, fuera.join('\n')).toEqual([])
    const desfase = hallazgos.filter((h) => h.dom).map((h) => `${h.escena} p${h.paso}: ${h.dom}`)
    expect.soft(desfase, desfase.join('\n')).toEqual([])
  })
}

test('presentador.html carga sin errores', async ({ page }, info) => {
  test.skip(info.project.name !== 'navegador-1600', 'basta con una vista')
  const errores: string[] = []
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()) })
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/presentador.html')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(500)
  await page.screenshot({ path: join(CAPTURAS, 'presentador-1600.png') })
  expect(errores, errores.join('\n')).toEqual([])
})
