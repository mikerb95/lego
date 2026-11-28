# Control de calidad

Dueño: lego-df. Última corrida: pendiente (el motor y el servidor aún no están listos).

## Cómo correr

```bash
npx playwright test --project=estatico          # reglas de contenido y estilo, sin navegador
npx playwright test                             # todo, con navegador (usa el servidor de 5180)
```

- `e2e/reglas.spec.ts`: en `taller.ts` y `muestras.ts` revisa `notas.length === pasos + 1`, pasos por tipo,
  suma de minutos de escenas y bloques contra `minutosTotales` (tolerancia: 10 % o 5 min), ids únicos,
  bloques existentes, voto con correcta válida y simulador dentro de la cuadrícula.
  En `src`, `docs`, `e2e` y los html: sin em dash ni en dash, sin `border-left`, sin cursiva.
- `e2e/recorrido.spec.ts`: abre `galeria.html` e `index.html` a 1600x900 y 1280x720, avanza con
  ArrowRight por todas las escenas y pasos, falla con errores de consola, recursos caídos o elementos
  que se salen del lienzo. Guarda capturas (llegada y último paso de cada escena) y un
  `hallazgos-*.json` por página y vista en `e2e/capturas/`.

## Ganchos que las pruebas esperan del motor (pedidos a lego-0c)

- Lienzo de 1600x900 con `data-lienzo`.
- Escena montada con `data-escena="<id>"` y `data-paso="<n>"`.
- ArrowRight avanza un paso, también en la galería.

## Hallazgos por dueño

### lego-0c (motor)
- Pendiente de primera corrida.

### lego-00 (escenas generales)
- Pendiente de primera corrida.

### lego-8c (escenas del robot)
- Pendiente de primera corrida.

### lego-c9 (contenido)
- `src/contenido/taller.ts` todavía no existe.

### lego-45 (orquestación)
- `tsconfig.json` incluye `e2e`, que usa `node:fs`; falta `@types/node` para que `npm run build` compile.
