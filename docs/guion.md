# Guion: Robotización con LEGO

Presentación corta (10 minutos) para mostrar el trabajo hecho: un robot LEGO que se maneja desde la web, con IA, control remoto o terminal.
Tono de muestra de resultados: "construimos", "esto hace", cifras reales. Sin preguntas a la sala, sin votos ni reto.

## Bloques

| Bloque | Min | Qué se muestra |
|---|---|---|
| Qué construimos | 1.5 | El proyecto en una frase |
| Cómo funciona | 4.5 | El robot, el recorrido de un pedido, los tres modos y la terminal |
| Seguridad | 1 | Los frenos y topes que construimos |
| Demo en vivo | 2 | El robot real respondiendo al chat |
| Cierre | 1 | Tres logros y qué sigue |
| **Total** | **10** | |

## Escenas

| # | id | Tipo | Bloque | Min | Pasos | Título | Qué muestra |
|---|---|---|---|---|---|---|---|
| 1 | portada | portada | que | 0.5 | 0 | Robotización con LEGO | Título y el robot en la mesa |
| 2 | que-construimos | idea | que | 1 | 3 | Construimos un robot que se maneja desde el navegador | Un robot real, tres formas de manejarlo, IA con herramientas |
| 3 | robot | robot | como | 1 | 4 | Dos ruedas, un sentido y un cerebro conectado | Hub, motor A, motor D, ultrasónico en 4 |
| 4 | flujo | flujo | como | 1.5 | 6 | Un pedido en español termina en un motor que gira | Persona, panel web, servidor, Claude con herramientas, robot, respuesta |
| 5 | modos | idea | como | 1 | 3 | Tres formas de manejarlo, con los mismos límites | Chat con IA, control remoto, terminal de 14 comandos |
| 6 | terminal | terminal | como | 1 | 3 | La terminal hace exactamente lo que se escribe | estado (real), sensor 4 (real), repetir 4 |
| 7 | seguridad | seguridad | seguridad | 1 | 4 | Cualquiera puede frenarlo, en cualquier momento | PARAR global con Esc, freno por pérdida de señal, topes, presupuesto y cola |
| 8 | demo | demo | demo | 2 | 0 | El robot responde en vivo | Chat: qué tienes conectado, HOLA y pitido, acercarse a la pared |
| 9 | cierre | cierre | cierre | 1 | 3 | Lo que ya funciona | Tres logros y qué sigue |

Sin agenda, voto, reto, descanso ni simulador.

## Configuración real del robot (leída con `estado`)

`batería 7.92 V · 1:vacío  2:vacío  3:vacío  4:ultrasónico  A:motor grande  B:error  C:error  D:motor grande`

Ruedas: motores grandes en A y D. Distancia: ultrasónico en 4. No hay sensor de color.
Lectura real del sensor: `sensor 4 → sensor 4 (ultrasónico, modo 0) = 32.1`.
