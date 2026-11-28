# Guion: Robotización con LEGO

Para el equipo, 90 minutos. Robot: https://robot.classify.in.net (chat con IA, control remoto y terminal).
Idea que debe quedar: un robot es sentir, decidir y actuar; con la IA se pasa de dar órdenes exactas a pedir resultados, pero los límites y el botón PARAR siguen siendo de las personas.

## Bloques

| Bloque | Min | Qué se logra |
|---|---|---|
| Apertura | 10 | Qué es robotizar y por qué se aprende con LEGO |
| Anatomía del robot | 12 | Reconocer sensores, motores y el programa que los une |
| Órdenes exactas | 16 | Manejar la terminal y entender que la máquina hace lo que se dice, no lo que se quiere |
| De órdenes a intención | 14 | Ver cómo la IA traduce un pedido en herramientas y lecturas de sensores |
| Seguridad y límites | 7 | Saber quién frena, qué topes existen y cuánto cuesta |
| Demo en vivo | 12 | Ver el robot real con chat y con control remoto |
| Reto en equipos | 15 | Programar un recorrido y ejecutarlo en el robot |
| Cierre | 4 | Tres ideas y el siguiente paso |
| **Total** | **90** | |

## Escenas

| # | id | Tipo | Bloque | Min | Pasos | Título (afirma algo) | Objetivo |
|---|---|---|---|---|---|---|---|
| 1 | portada | portada | apertura | 1 | 0 | Robotización con LEGO | Abrir y presentar el robot en la mesa |
| 2 | agenda | agenda | apertura | 2 | 0 | Hoy pasamos de mirar un robot a programarlo | Mostrar el recorrido y que habrá reto |
| 3 | sentir | idea | apertura | 4 | 3 | Robotizar es sentir, decidir y actuar | El ciclo básico que se repite toda la sesión |
| 4 | por-que-lego | comparacion | apertura | 3 | 0 | LEGO enseña lo mismo que una fábrica, sin el riesgo | Industrial vs LEGO: mismas ideas, error barato |
| 5 | anatomia | robot | anatomia | 9 | 6 | Cada pieza del robot tiene un solo trabajo | Hub, pantalla, motores B y C, motor A, sensores, parlante |
| 6 | voto-pared | voto | anatomia | 3 | 1 | ¿Quién sabe dónde está la pared? | El sensor mide, el programa decide |
| 7 | terminal | terminal | ordenes | 7 | 5 | La terminal hace exactamente lo que usted escribe | estado, avanzar, derecha, repetir, orden rechazada por tope |
| 8 | voto-repetir | voto | ordenes | 3 | 1 | Adivine la figura antes de verla | Predecir `repetir 4: avanzar 20; derecha 90` (cuadrado) |
| 9 | simulador | simulador | ordenes | 6 | 7 | Un error de un giro cambia todo el recorrido | Programa paso a paso hasta la meta esquivando un obstáculo |
| 10 | ordenes-vs-intencion | comparacion | intencion | 3 | 0 | Con la IA se pide el resultado, no los pasos | Terminal vs chat: qué gana y qué se pierde |
| 11 | flujo-ia | flujo | intencion | 7 | 6 | La IA no mueve motores: pide herramientas | Persona, Claude Opus 5.5, herramienta, servidor, robot, respuesta |
| 12 | voto-hasta-pared | voto | intencion | 4 | 1 | "Avanza hasta la pared" no es una orden exacta | Qué hace la IA con un pedido ambiguo |
| 13 | seguridad | seguridad | seguridad | 7 | 5 | Las personas siempre pueden frenar | PARAR y Esc, freno por pérdida de señal, topes, presupuesto, cola |
| 14 | demo-chat | demo | demo | 8 | 0 | El mismo robot, ahora con palabras | Chat: pedidos de menor a mayor ambición |
| 15 | demo-control | demo | demo | 4 | 0 | Soltar la flecha también es una orden | Control remoto y freno automático |
| 16 | reto | reto | reto | 15 | 0 | Su equipo programa el recorrido | Cuadrado de cinta, meta, pantalla y pitido |
| 17 | cierre | cierre | cierre | 4 | 3 | Lo que se llevan hoy | Tres ideas y el siguiente paso |

Cumple: 3 votos, 1 simulador, 1 terminal, 1 robot, 1 flujo, 2 demos, 1 reto. Sin descanso (90 min seguidos); si hace falta, se recortan 3 min del simulador y 2 de la demo de control.

## Supuestos a confirmar antes de la sesión

- Qué sensor está en cada puerto (se ve con `estado` en la terminal). El guion asume color en 3 y distancia en 4, motores de ruedas en B y C, motor A libre. Si cambia, se ajustan los textos de la escena 5.
- Escala del simulador (confirmada con lego-8c): 1 casilla = 20 cm, giros de 90, cuadrícula 8x5, inicio abajo a la izquierda mirando al norte.
- Pista del reto: un cuadrado de cinta de 40 cm de lado en el piso y una meta marcada.
