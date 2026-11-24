const { test } = require('node:test');
const assert = require('node:assert');
const { validateSize } = require('./size.js');

test('acepta filas y columnas enteras entre 1 y 20, incluidos los extremos', () => {
  assert.deepStrictEqual(validateSize(6, 5), { ok: true, rows: 6, cols: 5 });
  assert.deepStrictEqual(validateSize(1, 1), { ok: true, rows: 1, cols: 1 });
  assert.deepStrictEqual(validateSize(20, 20), { ok: true, rows: 20, cols: 20 });
});

test('rechaza 0 y 21, tanto en filas como en columnas, con un mensaje', () => {
  for (const [rows, cols] of [[0, 5], [21, 5], [6, 0], [6, 21]]) {
    const result = validateSize(rows, cols);

    assert.strictEqual(result.ok, false, `${rows}x${cols} debería rechazarse`);
    assert.strictEqual(typeof result.message, 'string');
    assert.ok(result.message.length > 0);
  }
});

test('rechaza valores vacíos o no enteros', () => {
  for (const bad of ['', 2.5, 'abc']) {
    for (const [rows, cols] of [[bad, 5], [6, bad]]) {
      const result = validateSize(rows, cols);

      assert.strictEqual(result.ok, false, `${JSON.stringify(rows)}x${JSON.stringify(cols)} debería rechazarse`);
      assert.ok(result.message.length > 0);
    }
  }
});
