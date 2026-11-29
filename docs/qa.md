# Control de calidad

Dueño: lego-df. Pasada final: 2026-11-28, sobre `taller.ts` corto (9 escenas, 10 min) y `muestras.ts` (14 tipos).

## Veredicto

**Sin bloqueantes.** 17 de 21 pruebas pasan; las 4 que fallan son aviso suave por etiquetas de 14 a 15 px
(ver lego-8c). Cero errores de consola, cero respuestas 4xx/5xx, cero elementos fuera del lienzo,
cero contenido recortado o escondido por scroll, y el DOM coincide con la escena y el paso esperados en todo el recorrido.

| Recorrido | 1600x900 | 1280x720 |
|---|---|---|
| index.html (taller.ts, 9 escenas, todos los pasos) | ok, aviso de etiquetas | ok, aviso de etiquetas |
| index.html?taller=muestras (14 escenas, todos los pasos) | ok, aviso de etiquetas | ok, aviso de etiquetas |
| galeria.html (cada tarjeta en su último paso) | ok | ok |
| presentador.html (todos los pasos, sin scroll horizontal) | ok | ok |

Reglas estáticas: 14 de 14 ok (pasos y notas, minutos, exposición corta sin voto, reto, agenda,
descanso ni siPreguntan, sin em dash ni en dash, sin `border-left`, sin cursiva).

## Cómo correr

```bash
npx playwright test --project=estatico          # reglas de contenido y estilo, sin navegador
npx playwright test                             # todo (usa el servidor de 5180, no levanta otro)
```

- `e2e/reglas.spec.ts`: en `taller.ts` y `muestras.ts` revisa `notas.length === pasos + 1`, pasos por tipo,
  minutos de escenas y bloques contra `minutosTotales` (10 % o 1 min en talleres cortos), ids únicos,
  bloques existentes, voto y simulador coherentes, y que `taller.ts` sea la exposición corta
  (7 a 13 min, 8 a 11 escenas, sin voto, reto, agenda, descanso ni siPreguntan).
  En `src`, `docs`, `e2e` y los html: sin em dash ni en dash, sin `border-left`, sin cursiva.
- `e2e/recorrido.spec.ts`: avanza con ArrowRight por todas las escenas y pasos a 1600x900 y 1280x720,
  con `reducedMotion: 'reduce'`. Falla con errores de consola, respuestas 4xx/5xx, elementos fuera de
  `[data-lienzo]` o desfase entre `[data-escena][data-paso]` y lo esperado. Avisa (fallo suave) con
  contenido recortado o escondido por scroll y con texto menor a 16 px del lienzo.
  Si Vite recarga la página porque otra sesión guardó un archivo, retoma por hash en el mismo punto.
- Capturas (llegada y último paso de cada escena) y `hallazgos-*.json` en `e2e/capturas/`.

## Hallazgos por dueño

### lego-0c (motor)
- Sin hallazgos. Los ganchos (`data-lienzo`, `data-escena`, `data-paso`, teclado, hash) funcionan.

### lego-00 (escenas generales)
- Sin hallazgos en la pasada final (seguridad y flujo ya corregidos).

### lego-8c (escenas del robot), no bloqueante
Estado: diferidos. El código quedó congelado para el despliegue; lego-8c los anotó en `docs/robot.md` para una segunda ronda.
- robot: etiquetas "vacío" y "error" de los puertos sin uso a 15 px del lienzo (y de bajo contraste).
  Son decorativas; subir a 16 px o más si se quiere que se lean desde el fondo de la sala.
- terminal: insignia "SIMULACIÓN" (`span.tl-terminal-sim`) a 14 px.
- simulador (solo en la galería): etiquetas "posición", "mira al" y "celda" a 14 px.

### lego-c9 (contenido)
- Sin hallazgos: pasos, notas, minutos (10) y tipos permitidos cuadran.
