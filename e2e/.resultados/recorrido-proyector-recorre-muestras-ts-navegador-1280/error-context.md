# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: recorrido.spec.ts >> proyector recorre muestras.ts
- Location: e2e/recorrido.spec.ts:112:3

# Error details

```
Error: texto menor a 16 px del lienzo:
robot: text 15px "error"
robot: text 15px "vacío"
terminal: span.tl-terminal-sim 14px "simulación"
simulador: span 14px "posición"
simulador: span 14px "mira al"
simulador: span 14px "celda"

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 8

- Array []
+ Array [
+   "robot: text 15px \"error\"",
+   "robot: text 15px \"vacío\"",
+   "terminal: span.tl-terminal-sim 14px \"simulación\"",
+   "simulador: span 14px \"posición\"",
+   "simulador: span 14px \"mira al\"",
+   "simulador: span 14px \"celda\"",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e6]:
    - generic [ref=e7]: Para llevarse
    - heading "Lo que se repite se puede pedir con palabras" [level=2] [ref=e8]
  - generic [ref=e11]:
    - list [ref=e12]:
      - listitem [ref=e13]:
        - generic [ref=e14]: "1"
        - heading "La IA interpreta" [level=3] [ref=e15]
        - paragraph [ref=e16]: Una herramienta concreta hace el trabajo.
      - listitem [ref=e17]:
        - generic [ref=e18]: "2"
        - heading "Los números mandan" [level=3] [ref=e19]
        - paragraph [ref=e20]: Nada se mueve con una orden vaga.
      - listitem [ref=e21]:
        - generic [ref=e22]: "3"
        - heading "Seguridad primero" [level=3] [ref=e23]
        - paragraph [ref=e24]: Leer siempre; mover con permiso.
    - generic [ref=e25]:
      - generic [ref=e26]: Lo que sigue
      - paragraph [ref=e27]: "Próxima sesión: el robot que ordena piezas por color."
```

# Test source

```ts
  72  |         if (tam < 16) diminutos.push({ selector: describir(el), texto: (el.textContent ?? '').trim().slice(0, 40), lados: `${tam}px` })
  73  |       }
  74  |       const esc = lienzo.querySelector<HTMLElement>('[data-escena]:not(.saliendo)')
  75  |       out.push({ lienzo: idx, escena: esc?.dataset.escena ?? '?', salidas: salidas.slice(0, 20), recortes: recortes.slice(0, 20), diminutos: diminutos.slice(0, 20) })
  76  |     })
  77  |     return out
  78  |   })
  79  | }
  80  | 
  81  | function vigilarErrores(page: Page): string[] {
  82  |   const errores: string[] = []
  83  |   page.on('console', (m) => { if (m.type() === 'error') errores.push(`console: ${m.text()} ${m.location().url ?? ''}`.trim()) })
  84  |   page.on('pageerror', (e) => errores.push(`pageerror: ${e.message}`))
  85  |   // ERR_ABORTED aparece cuando Vite recarga por cambios de otras sesiones: se ignora; se cuentan respuestas 4xx/5xx.
  86  |   page.on('response', (r) => { if (r.status() >= 400 && !/fonts\.g/.test(r.url())) errores.push(`http ${r.status()}: ${r.url()}`) })
  87  |   return errores
  88  | }
  89  | 
  90  | async function abrir(page: Page, url: string) {
  91  |   await page.goto(url, { waitUntil: 'load' })
  92  |   // presentador.html mantiene una conexión abierta y nunca llega a networkidle.
  93  |   if (!url.includes('presentador')) await page.waitForLoadState('networkidle').catch(() => {})
  94  |   await page.evaluate(() => document.fonts.ready)
  95  |   await page.waitForTimeout(800)
  96  | }
  97  | 
  98  | /** Espera a que termine la transición de escena del proyector. */
  99  | async function quieto(page: Page) {
  100 |   await page.waitForFunction(() => !document.querySelector('[data-lienzo] .entra, [data-lienzo] .saliendo'), null, { timeout: 5000 }).catch(() => {})
  101 |   await page.waitForTimeout(250)
  102 | }
  103 | 
  104 | const fmt = (s: Salida[]) => s.map((x) => `${x.selector} (${x.lados}) "${x.texto}"`).join(' | ')
  105 | 
  106 | const PROYECTOR: { url: string; base: string; fuente: NombreTaller }[] = [
  107 |   { url: '/index.html?taller=muestras', base: 'muestras', fuente: 'muestras' },
  108 |   { url: '/index.html', base: 'taller', fuente: 'taller' },
  109 | ]
  110 | 
  111 | for (const { url, base, fuente } of PROYECTOR) {
  112 |   test(`proyector recorre ${fuente}.ts`, async ({ page }, info) => {
  113 |     const taller = await cargarTaller(fuente)
  114 |     test.skip(!taller, `${fuente}.ts todavía no existe`)
  115 |     const vista = info.project.name.replace('navegador-', '')
  116 |     const errores = vigilarErrores(page)
  117 |     await abrir(page, url)
  118 |     await quieto(page)
  119 | 
  120 |     const secuencia = taller!.escenas.flatMap((e, k) => Array.from({ length: e.pasos + 1 }, (_, p) => ({ e, k, p })))
  121 |     const hallazgos: { escena: string; tipo: string; paso: number; salidas: Salida[]; recortes: Salida[]; diminutos: Salida[]; desfase?: string }[] = []
  122 |     let sinLienzo = false
  123 |     let recargas = 0
  124 | 
  125 |     for (let i = 0; i < secuencia.length; i++) {
  126 |       const { e, k, p } = secuencia[i]!
  127 |       const esperado = `${e.id}#${p}`
  128 |       const leer = () => page.evaluate(() => {
  129 |         const n = document.querySelector<HTMLElement>('[data-lienzo] [data-escena]:not(.saliendo)')
  130 |         return n ? `${n.dataset.escena}#${n.dataset.paso}` : 'ninguna'
  131 |       })
  132 |       let dom = 'ninguna'
  133 |       let medidas: Medida[] = []
  134 |       try {
  135 |         if (i > 0) {
  136 |           await page.keyboard.press('ArrowRight')
  137 |           await quieto(page)
  138 |         }
  139 |         dom = await leer()
  140 |         medidas = await medir(page)
  141 |       } catch {
  142 |         dom = 'recarga'
  143 |       }
  144 |       // Si Vite recargó la página (otra sesión guardó un archivo), se retoma por hash en el mismo punto.
  145 |       if (dom !== esperado && recargas < 20 && (dom === 'recarga' || page.url().split('#')[0] !== new URL(url, page.url()).href || dom === 'ninguna' || await page.evaluate(() => performance.getEntriesByType('navigation').length > 0 && performance.now() < 4000))) {
  146 |         recargas++
  147 |         await abrir(page, `${url}#${k + 1}/${p}`)
  148 |         await quieto(page)
  149 |         dom = await leer()
  150 |         medidas = await medir(page)
  151 |       }
  152 |       if (!medidas.length) sinLienzo = true
  153 |       const { salidas = [], recortes = [], diminutos = [] } = medidas[0] ?? {}
  154 |       if (salidas.length || recortes.length || diminutos.length || dom !== esperado) {
  155 |         hallazgos.push({ escena: e.id, tipo: e.datos.tipo, paso: p, salidas, recortes, diminutos, desfase: dom !== esperado ? `DOM ${dom}, esperado ${esperado}` : undefined })
  156 |       }
  157 |       if (p === 0 || p === e.pasos) {
  158 |         await page.screenshot({ path: join(CAPTURAS, `${base}-${vista}-${String(k + 1).padStart(2, '0')}-${e.id}-p${p}.png`) })
  159 |       }
  160 |     }
  161 | 
  162 |     writeFileSync(join(CAPTURAS, `hallazgos-${base}-${vista}.json`), JSON.stringify({ errores, sinLienzo, recargas, hallazgos }, null, 2))
  163 |     expect(sinLienzo, 'no se encontró [data-lienzo]').toBe(false)
  164 |     expect(errores, errores.join('\n')).toEqual([])
  165 |     const desfase = hallazgos.filter((h) => h.desfase).map((h) => h.desfase!)
  166 |     expect(desfase, desfase.join('\n')).toEqual([])
  167 |     const fuera = hallazgos.filter((h) => h.salidas.length).map((h) => `${h.escena} p${h.paso}: ${fmt(h.salidas)}`)
  168 |     expect(fuera, fuera.join('\n')).toEqual([])
  169 |     const ocultos = hallazgos.filter((h) => h.recortes.length).map((h) => `${h.escena} p${h.paso}: ${fmt(h.recortes)}`)
  170 |     expect.soft(ocultos, `contenido recortado o con scroll:\n${ocultos.join('\n')}`).toEqual([])
  171 |     const chicos = [...new Set(hallazgos.flatMap((h) => h.diminutos.map((d) => `${h.escena}: ${d.selector} ${d.lados} "${d.texto}"`)))]
> 172 |     expect.soft(chicos, `texto menor a 16 px del lienzo:\n${chicos.join('\n')}`).toEqual([])
      |                                                                                  ^ Error: texto menor a 16 px del lienzo:
  173 |   })
  174 | }
  175 | 
  176 | test('galeria.html: todas las muestras en su último paso', async ({ page }, info) => {
  177 |   const taller = await cargarTaller('muestras')
  178 |   const vista = info.project.name.replace('navegador-', '')
  179 |   const errores = vigilarErrores(page)
  180 |   await abrir(page, '/galeria.html')
  181 |   await page.screenshot({ path: join(CAPTURAS, `galeria-${vista}-llegada.png`), fullPage: true })
  182 | 
  183 |   // Cada tarjeta hasta su último paso con el botón "siguiente".
  184 |   const tarjetas = page.locator('.ga-tarjeta')
  185 |   await expect(tarjetas).toHaveCount(taller!.escenas.length)
  186 |   for (let k = 0; k < taller!.escenas.length; k++) {
  187 |     const sig = tarjetas.nth(k).locator('[data-accion="siguiente"]')
  188 |     for (let p = 0; p < taller!.escenas[k]!.pasos; p++) await sig.click()
  189 |   }
  190 |   await page.waitForTimeout(1200)
  191 |   await page.screenshot({ path: join(CAPTURAS, `galeria-${vista}-final.png`), fullPage: true })
  192 | 
  193 |   const medidas = await medir(page)
  194 |   writeFileSync(join(CAPTURAS, `hallazgos-galeria-${vista}.json`), JSON.stringify({ errores, medidas: medidas.filter((m) => m.salidas.length || m.recortes.length || m.diminutos.length) }, null, 2))
  195 |   expect(errores, errores.join('\n')).toEqual([])
  196 |   const fuera = medidas.filter((m) => m.salidas.length).map((m) => `${m.escena}: ${fmt(m.salidas)}`)
  197 |   expect(fuera, fuera.join('\n')).toEqual([])
  198 | })
  199 | 
  200 | test('presentador.html recorre taller.ts', async ({ page }, info) => {
  201 |   const taller = await cargarTaller('taller')
  202 |   test.skip(!taller, 'taller.ts todavía no existe')
  203 |   const vista = info.project.name.replace('navegador-', '')
  204 |   const errores = vigilarErrores(page)
  205 |   await abrir(page, '/presentador.html')
  206 |   const total = taller!.escenas.reduce((s, e) => s + e.pasos + 1, 0)
  207 |   const desborde: string[] = []
  208 |   let k = 0
  209 |   let p = 0
  210 |   for (let n = 0; n < total; n++) {
  211 |     if (n > 0) {
  212 |       await page.keyboard.press('ArrowRight')
  213 |       await page.waitForTimeout(300)
  214 |       if (p < taller!.escenas[k]!.pasos) p++
  215 |       else { k++; p = 0 }
  216 |     }
  217 |     const e = taller!.escenas[k]!
  218 |     // La página del presentador no debe tener scroll horizontal ni contenido fuera de la ventana.
  219 |     const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  220 |     if (ancho > 2) desborde.push(`${e.id} p${p}: scroll horizontal de ${ancho}px`)
  221 |     if (p === 0 || p === e.pasos) await page.screenshot({ path: join(CAPTURAS, `presentador-${vista}-${String(k + 1).padStart(2, '0')}-${e.id}-p${p}.png`) })
  222 |   }
  223 |   writeFileSync(join(CAPTURAS, `hallazgos-presentador-${vista}.json`), JSON.stringify({ errores, desborde }, null, 2))
  224 |   expect(errores, errores.join('\n')).toEqual([])
  225 |   expect(desborde, desborde.join('\n')).toEqual([])
  226 | })
  227 | 
```