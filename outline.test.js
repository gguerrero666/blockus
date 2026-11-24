const { test } = require('node:test');
const assert = require('node:assert');
const { outlineEdges } = require('./outline.js');

// Un lado es un segmento [[fila1, col1], [fila2, col2]] entre vértices de la cuadrícula.
const keys = (edges) => edges.map((e) => JSON.stringify(e)).sort();

test('una pieza de una sola celda tiene 4 lados de contorno', () => {
  const edges = outlineEdges([[0, 0]]);

  assert.deepStrictEqual(
    keys(edges),
    keys([
      [[0, 0], [0, 1]], // arriba
      [[1, 0], [1, 1]], // abajo
      [[0, 0], [1, 0]], // izquierda
      [[0, 1], [1, 1]], // derecha
    ])
  );
});

test('la D (2 celdas en fila) tiene 6 lados y no incluye el lado compartido entre sus celdas', () => {
  const edges = outlineEdges([[0, 0], [0, 1]]);

  assert.deepStrictEqual(
    keys(edges),
    keys([
      [[0, 0], [0, 1]], // arriba, celda izquierda
      [[0, 1], [0, 2]], // arriba, celda derecha
      [[1, 0], [1, 1]], // abajo, celda izquierda
      [[1, 1], [1, 2]], // abajo, celda derecha
      [[0, 0], [1, 0]], // extremo izquierdo
      [[0, 2], [1, 2]], // extremo derecho
    ])
  );
});

test('la S (cuadrado de 2x2) tiene 8 lados y ninguno interior', () => {
  const edges = outlineEdges([[0, 0], [0, 1], [1, 0], [1, 1]]);

  assert.deepStrictEqual(
    keys(edges),
    keys([
      [[0, 0], [0, 1]], [[0, 1], [0, 2]], // arriba
      [[2, 0], [2, 1]], [[2, 1], [2, 2]], // abajo
      [[0, 0], [1, 0]], [[1, 0], [2, 0]], // izquierda
      [[0, 2], [1, 2]], [[1, 2], [2, 2]], // derecha
    ])
  );
});

test('la T (4 celdas) tiene 10 lados y ninguno entre sus propias celdas', () => {
  const edges = outlineEdges([[0, 0], [0, 1], [0, 2], [1, 1]]);

  assert.deepStrictEqual(
    keys(edges),
    keys([
      [[0, 0], [0, 1]], [[0, 1], [0, 2]], [[0, 2], [0, 3]], // arriba
      [[0, 0], [1, 0]], // izquierda de la celda superior izquierda
      [[1, 0], [1, 1]], // bajo la celda superior izquierda
      [[1, 1], [2, 1]], // izquierda del pie
      [[2, 1], [2, 2]], // bajo el pie
      [[1, 2], [2, 2]], // derecha del pie
      [[1, 2], [1, 3]], // bajo la celda superior derecha
      [[0, 3], [1, 3]], // derecha de la celda superior derecha
    ])
  );
});
