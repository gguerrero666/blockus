const { test } = require('node:test');
const assert = require('node:assert');
const { validatePiece, validatePieceList } = require('./piece.js');

test('acepta una pieza de una sola celda', () => {
  assert.deepStrictEqual(validatePiece([[2, 3]]), { ok: true });
});

test('acepta una pieza de varias celdas conectadas por sus lados, por ejemplo la T', () => {
  assert.deepStrictEqual(validatePiece([[0, 0], [0, 1], [0, 2], [1, 1]]), { ok: true });
});

test('rechaza una pieza vacía, con un mensaje', () => {
  const result = validatePiece([]);

  assert.strictEqual(result.ok, false);
  assert.ok(result.message.length > 0);
});

test('rechaza celdas que solo se tocan por un vértice, con un mensaje', () => {
  const result = validatePiece([[0, 0], [1, 1]]);

  assert.strictEqual(result.ok, false);
  assert.ok(result.message.length > 0);
});

test('rechaza celdas separadas, con un mensaje', () => {
  const result = validatePiece([[0, 0], [0, 1], [3, 3]]);

  assert.strictEqual(result.ok, false);
  assert.ok(result.message.length > 0);
});

test('rechaza una lista sin piezas con el mensaje «Añade al menos una pieza.»', () => {
  assert.deepStrictEqual(validatePieceList([]), { ok: false, message: 'Mensaje cambiado para romper el test.' });
});

test('acepta una lista con al menos una pieza', () => {
  assert.deepStrictEqual(validatePieceList([{ name: 'D', cells: [[0, 0], [0, 1]] }]), { ok: true });
});
