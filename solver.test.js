const { test } = require('node:test');
const assert = require('node:assert');
const { solve } = require('./solver.js');

// Problema 1 de problem.md: tablero de 5 columnas x 6 filas
const problem1 = {
  rows: 6,
  cols: 5,
  pieces: [
    { name: 'T', cells: [[0, 0], [0, 1], [0, 2], [1, 1]] },
    { name: 'S', cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
    { name: 'D', cells: [[0, 0], [0, 1]] },
  ],
};

test('devuelve las tres piezas T, S y D dentro del tablero y sin solaparse', () => {
  const solution = solve(problem1);

  assert.ok(solution, 'se esperaba una solución');
  assert.deepStrictEqual(solution.map((p) => p.name).sort(), ['D', 'S', 'T']);

  const seen = new Set();
  for (const placement of solution) {
    const original = problem1.pieces.find((p) => p.name === placement.name);
    assert.strictEqual(placement.cells.length, original.cells.length);
    for (const [r, c] of placement.cells) {
      assert.ok(r >= 0 && r < problem1.rows && c >= 0 && c < problem1.cols, `(${r},${c}) fuera del tablero`);
      const key = `${r},${c}`;
      assert.ok(!seen.has(key), `(${r},${c}) solapada`);
      seen.add(key);
    }
  }
});

test('alguna pieza cubre una de las cuatro esquinas del tablero', () => {
  const solution = solve(problem1);

  const corners = new Set([
    '0,0',
    `0,${problem1.cols - 1}`,
    `${problem1.rows - 1},0`,
    `${problem1.rows - 1},${problem1.cols - 1}`,
  ]);
  const coversCorner = solution.some((p) => p.cells.some(([r, c]) => corners.has(`${r},${c}`)));

  assert.ok(coversCorner, 'ninguna pieza cubre una esquina');
});

test('cada pieza, salvo la primera, toca por un vértice a una pieza colocada antes (orden libre)', () => {
  const solution = solve(problem1);

  const touchesAtCorner = (a, b) =>
    a.cells.some(([r1, c1]) => b.cells.some(([r2, c2]) => Math.abs(r1 - r2) === 1 && Math.abs(c1 - c2) === 1));

  // Orden libre: existe un orden válido si, partiendo de una pieza cualquiera,
  // se pueden ir añadiendo piezas que toquen por vértice a las ya añadidas.
  const connected = [solution[0]];
  const pending = solution.slice(1);
  let grew = true;
  while (pending.length > 0 && grew) {
    grew = false;
    for (let i = 0; i < pending.length; i++) {
      if (connected.some((c) => touchesAtCorner(c, pending[i]))) {
        connected.push(pending.splice(i, 1)[0]);
        grew = true;
        break;
      }
    }
  }

  assert.strictEqual(pending.length, 0, `sin tocar por vértice: ${pending.map((p) => p.name)}`);
});

test('ningún par de piezas de la solución comparte un lado', () => {
  const solution = solve(problem1);

  const sharesEdge = (a, b) =>
    a.cells.some(([r1, c1]) => b.cells.some(([r2, c2]) => Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1));

  for (let i = 0; i < solution.length; i++) {
    for (let j = i + 1; j < solution.length; j++) {
      assert.ok(!sharesEdge(solution[i], solution[j]), `${solution[i].name} y ${solution[j].name} comparten un lado`);
    }
  }
});

test('devuelve null cuando las piezas no caben en el tablero', () => {
  const tiny = { ...problem1, rows: 1, cols: 1 };

  assert.strictEqual(solve(tiny), null);
});

test('resuelve girando una pieza cuando solo cabe girada', () => {
  const column = { rows: 3, cols: 1, pieces: [{ name: 'D', cells: [[0, 0], [0, 1]] }] };

  const solution = solve(column);

  assert.ok(solution, 'se esperaba una solución girando la D');
  const [[r1, c1], [r2, c2]] = solution[0].cells;
  assert.strictEqual(c1, c2, 'las dos celdas deben estar en la misma columna');
  assert.strictEqual(Math.abs(r1 - r2), 1, 'las dos celdas deben estar en filas consecutivas');
});

test('devuelve null cuando las piezas caben pero ninguna puede cubrir una esquina', () => {
  const cross = {
    rows: 3,
    cols: 3,
    pieces: [{ name: 'X', cells: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]] }],
  };

  assert.strictEqual(solve(cross), null);
});

test('termina en pocos segundos con seis piezas de una celda además de T, S y D', () => {
  const { spawnSync } = require('node:child_process');
  const script = `
    const { solve } = require('./solver.js');
    const pieces = [
      { name: 'T', cells: [[0, 0], [0, 1], [0, 2], [1, 1]] },
      { name: 'S', cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
      { name: 'D', cells: [[0, 0], [0, 1]] },
      ...Array.from({ length: 6 }, (_, i) => ({ name: 'M' + i, cells: [[0, 0]] })),
    ];
    console.log(JSON.stringify(solve({ rows: 6, cols: 5, pieces })));
  `;

  const run = spawnSync(process.execPath, ['-e', script], { cwd: __dirname, timeout: 5000 });

  assert.ok(!run.error, 'la búsqueda no terminó en 5 segundos');
  assert.strictEqual(run.status, 0);
  const solution = JSON.parse(run.stdout.toString());
  assert.ok(solution, 'se esperaba una solución');
  assert.strictEqual(solution.length, 9, 'deben colocarse las 9 piezas');
});

test('el código armado para el worker resuelve un problema por sí solo, sin nada más de la página', () => {
  const vm = require('node:vm');
  const { workerSource } = require('./solver.js');
  // Entorno vacío, como el de un worker: lo único disponible es postMessage.
  const replies = [];
  const sandbox = { postMessage: (data) => replies.push(JSON.parse(JSON.stringify(data))) };
  vm.createContext(sandbox);

  vm.runInContext(workerSource(), sandbox);
  sandbox.onmessage({ data: { rows: 3, cols: 1, pieces: [{ name: 'D', cells: [[0, 0], [0, 1]] }] } });

  assert.strictEqual(replies.length, 1);
  assert.strictEqual(replies[0].length, 1);
  assert.strictEqual(replies[0][0].name, 'D');
  assert.deepStrictEqual(replies[0][0].cells.map(([, c]) => c), [0, 0], 'la D debe quedar vertical');
});
