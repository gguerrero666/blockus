# Blockus

Aplicación web que resuelve problemas de colocación de piezas con reglas de Blokus y muestra la solución en un tablero.

**Ver la página:** https://gguerrero666.github.io/blockus/

## Reglas

- Las piezas se pueden girar, pero no voltear en espejo.
- La primera pieza debe cubrir una de las cuatro esquinas del tablero.
- Cada pieza siguiente debe tocar por una esquina (en diagonal) al menos una pieza ya colocada.
- Dos piezas nunca pueden tocarse por un lado.
- Las piezas se pueden colocar en cualquier orden.

## Problema 1

En un tablero de 6 filas por 5 columnas, colocar estas tres piezas:

```
T          S          D

■ ■ ■      ■ ■        ■ ■
  ■        ■ ■
```

Es el problema que aparece al abrir la página.

## Cómo usarla

1. **Tablero:** escribe el número de filas y columnas (enteros de 1 a 20).
2. **Añadir una pieza:** márcala con clics en la cuadrícula de 5 × 5 y pulsa "Añadir pieza". Sus celdas deben estar unidas por los lados.
3. **Quitar una pieza:** pasa el mouse sobre ella y haz clic en el bote de basura.
4. **Resolver:** pulsa "Resolver" después de cambiar el tablero o las piezas.

La búsqueda se corta a los 10 segundos. Mientras dura, no se pueden cambiar el tablero ni las piezas.

Las piezas no se guardan: al recargar la página vuelven a ser T, S y D.

## Uso en local

No hay que instalar nada: descarga el repositorio y abre `index.html` con doble clic.

Los tests necesitan [Node.js](https://nodejs.org/) (probados con la versión 26):

```
node --test
```

## Publicación

Cada cambio que se sube a la rama `main` ejecuta los tests en GitHub Actions. La página se publica en GitHub Pages solo si todos pasan (`.github/workflows/pages.yml`).
