---
summary: El inventario, las ventas y los reportes de una tienda en una aplicación de escritorio sin conexión que funciona en español y en árabe.
images:
  - src: ../../../assets/inventory-es.png
    alt: Tabla de productos en la interfaz en español, con nombres en árabe y español, stock, costo y precio
    caption: La lista de productos en español, con datos de ejemplo.
  - src: ../../../assets/inventory-ar.png
    alt: La misma tabla de productos en la interfaz en árabe, reflejada para leerse de derecha a izquierda
    caption: La misma pantalla en árabe. Se refleja todo el diseño, no solo el texto.
---
## El problema

Una pequeña tienda familiar necesitaba saber qué tenía en stock, qué había vendido y cuánto había ganado. Quienes la usan trabajan en español y en árabe, en una sola computadora, y no deberían necesitar una cuenta ni conexión a internet.

## Mi parte

Hice todo: la base de datos, las reglas de negocio, la interfaz, las pruebas y el empaquetado para Windows.

## Cómo funciona

Es una aplicación de escritorio en PySide6 sobre un único archivo SQLite. La interfaz llama a servicios de inventario, ventas, reportes y respaldos, y solo esos servicios tocan la base de datos. Cada producto tiene un nombre en árabe y otro en español, sin importar el idioma de la interfaz.

## Decisiones que vale la pena explicar

### El dinero nunca es un número de punto flotante

SQLite no tiene un tipo decimal, y la solución habitual guarda los precios como números de punto flotante, que poco a poco pierden centavos. Guardo cada monto como una cantidad entera de diezmilésimas y lo convierto a un decimal exacto en Python, así los totales siempre cuadran.

### Las ventas pasadas no cambian cuando cambian los precios

Cada compra nueva actualiza el costo promedio de un producto. Una venta conserva el costo que tenía al completarse, así que la ganancia del mes pasado sigue igual después de un alza este mes.

### La vista previa no puede equivocarse

Antes de agregar stock, la aplicación muestra cuál será el nuevo costo promedio. La vista previa y la actualización real llaman a la misma función, así que no pueden dar respuestas distintas.

### Las pruebas usan una base de datos real

Hay más de 100 pruebas automatizadas. Se ejecutan sobre archivos SQLite temporales en lugar de simulaciones, y algunas manejan las ventanas reales desde crear un producto hasta generar el reporte.
