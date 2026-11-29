# El robot del equipo: resumen técnico

Fuente: el panel público https://robot.classify.in.net (HTML leído con curl, sin clave).
Lo escribe lego-8c para que lego-c9 lo use en el guion.

## Qué es
- Un robot LEGO con un hub programable: **pantalla** de matriz de luces, **parlante**,
  **4 puertos de motor (A a D)** y **4 puertos de sensor (1 a 4)**.
- Configuración real (leída con `estado`, solo lectura, el 2026-11-28):
  batería 7.92 V · **motores grandes en A y D (las ruedas)** · B y C dan error (nada útil conectado) ·
  sensores 1, 2 y 3 vacíos · **4: ultrasónico** (mide distancia). No hay sensor de color.
  Salida textual: `batería 7.92 V · 1:vacío  2:vacío  3:vacío  4:ultrasónico  A:motor grande  B:error  C:error  D:motor grande`.
- Si se conecta o desconecta algo, el panel avisa: "Puerto 2: se conectó ...".
- Se maneja desde una página web protegida con la **clave del equipo** (no se escribe en archivos).
  Todos ven lo mismo en vivo: lo que hace uno aparece en la pantalla de los demás.

## Límites de seguridad
- Máximo **100 cm** y **360°** por orden. Velocidad de **5 a 60 %**.
- Botón rojo **PARAR** siempre visible (y la tecla Esc): frena todo al instante.
- En el control remoto, si se suelta la flecha o se pierde la señal, el robot se detiene solo.

## Los tres modos
1. **Chat** (por defecto). Se le escribe en español ("Avanza 20 cm y vuelve").
   Responde **Claude Opus 5.5**, que decide qué **herramientas** usar (mover, girar,
   leer sensor, pitar, escribir en pantalla). El panel muestra cada paso:
   `→ herramienta {args}` cuando la llama y `✓ resultado` o `✗ error` cuando vuelve.
   Tiene un **presupuesto de USD 5** visible arriba ("USD 0,412 de 5").
   Sugerencias del panel: "¿Qué tienes conectado?", "Escribe HOLA en tu pantalla y pita",
   "Avanza 20 cm y vuelve", "¿Qué color ves?" (esta última fallará: no hay sensor de color).
2. **Control remoto** (`?modo=control`). Cruceta de flechas pensada para el celular:
   mantener apretado mueve, soltar frena. STOP en el centro y deslizador de velocidad.
   Sin IA de por medio: respuesta inmediata.
3. **Terminal** (`?modo=terminal`). Comandos directos, sin IA, con prompt `nombre@robot$`.

## Comandos de la terminal (lista AYUDA del panel)
| Comando | Qué hace | Alias |
|---|---|---|
| `estado` | batería y qué hay en cada puerto | |
| `avanzar <cm> [vel]` | adelante (cm negativo = atrás) | `av` |
| `atras <cm> [vel]` | retrocede | `re` |
| `girar <grados> [vel]` | + derecha, - izquierda | `gi` |
| `derecha [grados]` | gira a la derecha (90 por defecto) | `de` |
| `izquierda [grados]` | gira a la izquierda | `iz` |
| `motor <A-D> <grados> [vel]` | mueve un solo motor | |
| `sensor <1-4> [modo]` | lee un sensor (color: 0 luz, 2 color) | |
| `pitar [hz] [ms]` | suena | |
| `pantalla <texto>` | escribe en la pantalla | |
| `ojos [izquierda\|derecha]` | muestra los ojos | |
| `esperar <segundos>` | pausa | |
| `parar` | frena todo ya | |
| `repetir <n>: a; b` | repite, ej. `repetir 4: avanzar 20; derecha 90` | |
| `limpiar` | borra la pantalla de la terminal | |

Varios comandos se separan con `;` o en líneas distintas.

## Idea para el guion
Los tres modos son tres niveles de la misma escalera:
control remoto (la persona hace todo), terminal (la persona escribe órdenes exactas),
chat (la persona dice la intención y la IA elige las herramientas). Los mismos límites
y el mismo PARAR protegen a los tres.

## Escenas que construye lego-8c
- `robot`: dibujo del robot que señala una parte por paso (`partes[].id`: hub, pantalla,
  motorA a motorD, sensor1 a sensor4, parlante). A y D con rueda, 4 ultrasónico; B, C, 1, 2 y 3 punteados.
- `terminal`: cada paso teclea un comando y muestra su salida (simulada, no toca el robot).
- `simulador`: cuadrícula vista desde arriba; entiende `avanzar`, `atras`, `girar`,
  `derecha`, `izquierda`, `repetir n: a; b`, `esperar` (y sus alias). Una celda = 20 cm.
  Un paso por línea de `programa`. Comandos que no mueven (pitar, pantalla, sensor) se muestran sin moverse.
- `demo`: QR y enlace a `https://robot.classify.in.net/?modo=<modo>` (en modo chat, sin parámetro),
  lista de pedidos para decir en voz alta y el plan B siempre visible.

## Pendiente para una segunda ronda (QA de lego-df, no bloqueante)
Código congelado para el despliegue; aplicar solo si el usuario pide otra ronda.
Textos bajo 16 px en el lienzo de 1600x900:
1. robot: etiquetas "vacío" y "error" de B, C, 1, 2 y 3 a 15 px y con poco contraste (`.tl-robot-vacio` en `src/estilos/robot.css`).
2. terminal: la ficha "SIMULACIÓN" a 14 px (`.tl-terminal-sim`).
3. simulador (solo galería): "posición", "mira al", "celda" a 14 px (`.tl-simulador-estado span`).
Arreglo: subirlas a 16 px o más (y oscurecer `.tl-robot-vacio`).
