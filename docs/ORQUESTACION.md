# Orquestación: presentación "Robotización con LEGO"

Orquestador: **lego-45**. Contrato: `src/tipos.ts` (solo lo edita lego-45; pide cambios por mensaje).
Cada sesión escribe SOLO en sus archivos. Nada de commits.

## Decisiones
- Presentación web aparte (Vite + TypeScript, sin backend) en `/home/mike/dev/learning/lego`.
- Público: el equipo. Duración: unos 90 min.
- Forma y estilo copiados de la capacitación 1 de eko: `/home/mike/dev/work/github.com/eko`
  (`src/lib/talleres/taller1.ts`, `src/styles/taller.css`, `src/components/taller/`, `src/scripts/taller/`, `docs/plan-capacitaciones.md`).
  Lienzo 1600x900 escalado, una escena a la vez, pasos por clic, vista de presentador con notas y cronómetro.
  Paleta: papel #F5F2EE, tinta #0E1C26, deep #124E7D, forest #179C91, aqua #00AA9F, clay #B8926F. Títulos Bricolage Grotesque 600, texto Geist, mono Geist Mono.
  Cuadrícula de puntos de fondo. Se destaca con color, nunca cursiva. Trato de usted, frases cortas, títulos que afirman algo.
- Reglas duras: NUNCA em dash ni en dash como puntuación. NUNCA `border-left` de acento en tarjetas. Español con tildes.
- Robot: https://robot.classify.in.net (la clave no se escribe en archivos). Chat con IA (Claude Opus 5.5, presupuesto USD 5), control remoto y terminal.
  NO mover el robot físico sin permiso del usuario. Leer la página o `/api/estado` está bien.

## Archivos y dueños
| Sesión | Rol | Escribe en |
|---|---|---|
| lego-0c | Motor y estilos base | `src/motor/*` (proyector.ts, presentador.ts, galeria.ts, registro.ts), `src/estilos/base.css` |
| lego-c9 | Guion y contenido | `src/contenido/taller.ts`, `docs/guion.md` |
| lego-00 | Escenas generales | `src/escenas/{portada,agenda,idea,comparacion,flujo,voto,reto,seguridad,descanso,cierre}.ts` + `src/estilos/escenas.css` |
| lego-8c | Escenas del robot | `src/escenas/{robot,terminal,simulador,demo}.ts` + `src/estilos/robot.css`, `docs/robot.md` |
| lego-df | Galería de pruebas y QA | `src/contenido/muestras.ts`, `e2e/*`, `playwright.config.ts`, `docs/qa.md` |
| lego-b5 | Despliegue en Vercel | `vercel.json`, `.vercel/` (preview ya; producción solo cuando lego-45 lo diga) |

## Convenciones
- Cada `src/escenas/<tipo>.ts` hace `export default` de un `Renderizador<'<tipo>'>` (ver tipos.ts). Clases CSS con prefijo `tl-<tipo>-`.
- `src/motor/registro.ts` (lego-0c) importa todos los renderizadores con `import.meta.glob('../escenas/*.ts')`; si falta uno, muestra un marcador "escena <tipo> pendiente".
- `pasos` por tipo: idea = puntos.length; flujo = nodos.length; robot = partes.length; terminal = lineas.length;
  simulador = programa.length; voto = 1 (revela); seguridad = reglas.length; cierre = ideas.length; el resto 0.
- `notas.length === pasos + 1`.
- `src/contenido/muestras.ts` (lego-df) exporta un `Taller` con una escena de ejemplo por tipo: lo usa `galeria.html`.
- `index.html` y `presentador.html` usan `src/contenido/taller.ts`.
- Comandos: `npm run dev` (puerto 5180), `npm run build`. Solo lego-0c deja corriendo el servidor de desarrollo; los demás lo usan.
- Al terminar, cada sesión avisa a lego-45 por mensaje con lo hecho y lo pendiente.
