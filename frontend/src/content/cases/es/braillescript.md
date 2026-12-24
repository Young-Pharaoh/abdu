---
summary: Un transcriptor de español a Braille cuyo resultado sirve en una pantalla, en un letrero impreso o bajo un punzón.
images:
  - src: ../../../assets/braillescript.png
    alt: El texto "Hola Mundo 123" en Braille Unicode y en celdas individuales con puntos en relieve
    caption: «Hola Mundo 123» en Braille Unicode y en celdas con etiquetas. Las celdas adicionales son los signos de mayúscula y de número.
---
## El problema

Hacer una etiqueta en Braille o un material educativo suele implicar buscar cada carácter a mano. BrailleScript recibe texto común en español y produce Braille listo para mostrar, imprimir o perforar.

## Mi parte

Fue un trabajo universitario en equipo. Diseñé y construí la API, la interfaz y la configuración de contenedores.

## Cómo funciona

Un backend en FastAPI convierte el texto en una lista de celdas, cada una con su carácter, sus puntos en relieve y su tipo. La interfaz en React dibuja esas celdas como SVG, y la misma lista alimenta las exportaciones a PNG y PDF. En Docker, nginx sirve la interfaz y pasa las peticiones de la API al backend.

## Decisiones que vale la pena explicar

### El Braille no es un símbolo por letra

Una mayúscula necesita un signo delante, y una palabra toda en mayúsculas necesita dos. Una serie de dígitos empieza con el signo de número, porque los dígitos reutilizan las formas de las primeras letras. Después de un separador decimal, ese signo tiene que aparecer otra vez. El codificador sabe si está dentro de una palabra o de un número, así que todo esto ocurre sin que la persona tenga que pensarlo.

### Un solo codificador para todas las salidas

La pantalla, el PNG y el PDF leen la misma lista de celdas. Una corrección en una regla del Braille llega a los tres a la vez, y una exportación no puede contradecir la vista previa.

### Una exportación en espejo para escribir a mano

Con regleta y punzón se perfora desde el reverso de la hoja, así que todo debe estar invertido. La exportación en espejo invierte el orden de las celdas de cada fila e intercambia los puntos dentro de cada celda, pero mantiene legibles las etiquetas impresas.
