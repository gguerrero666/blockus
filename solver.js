function solve(problem) {
  return place(problem, problem.pieces, [], new Set(), new Set());
}

function place(problem, remaining, placed, occupied, failed) {
  if (remaining.length === 0) return placed;
  // Las reglas solo miran las celdas ocupadas y las formas que faltan, no el orden en que
  // se colocaron: si este estado ya falló por otro camino, no hace falta volver a explorarlo.
  const stateKey = [...occupied].sort().join(';') + '|' + remaining.map((p) => shapeKey(p.cells)).sort().join(';');
  if (failed.has(stateKey)) return null;
  const tried = new Set();
  for (const piece of remaining) {
    // Piezas con la misma forma son intercambiables: probar una sola vez por nivel.
    const key = shapeKey(piece.cells);
    if (tried.has(key)) continue;
    tried.add(key);
    const rest = remaining.filter((p) => p !== piece);
    for (const shape of orientations(piece.cells)) {
      for (let dr = 0; dr < problem.rows; dr++) {
        for (let dc = 0; dc < problem.cols; dc++) {
          const cells = shape.map(([r, c]) => [r + dr, c + dc]);
          const fits = cells.every(
            ([r, c]) => r < problem.rows && c < problem.cols && !occupied.has(`${r},${c}`)
          );
          if (!fits) continue;
          const touchesEdge = cells.some(([r, c]) =>
            [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].some(([nr, nc]) => occupied.has(`${nr},${nc}`))
          );
          if (touchesEdge) continue;
          const touchesCorner = cells.some(([r, c]) =>
            [[r - 1, c - 1], [r - 1, c + 1], [r + 1, c - 1], [r + 1, c + 1]].some(([nr, nc]) => occupied.has(`${nr},${nc}`))
          );
          if (placed.length > 0 && !touchesCorner) continue;
          const coversBoardCorner = cells.some(
            ([r, c]) => (r === 0 || r === problem.rows - 1) && (c === 0 || c === problem.cols - 1)
          );
          if (placed.length === 0 && !coversBoardCorner) continue;
          const next = new Set(occupied);
          cells.forEach(([r, c]) => next.add(`${r},${c}`));
          const result = place(problem, rest, [...placed, { name: piece.name, cells }], next, failed);
          if (result) return result;
        }
      }
    }
  }
  failed.add(stateKey);
  return null;
}

// Las orientaciones distintas (0°, 90°, 180°, 270°), cada una con su fila y columna mínimas en 0.
// Una pieza simétrica tiene menos de 4: las repetidas se descartan.
function orientations(cells) {
  const result = [];
  const seen = new Set();
  let current = cells;
  for (let i = 0; i < 4; i++) {
    const minR = Math.min(...current.map(([r]) => r));
    const minC = Math.min(...current.map(([, c]) => c));
    const shape = current.map(([r, c]) => [r - minR, c - minC]);
    const key = JSON.stringify([...shape].sort(([r1, c1], [r2, c2]) => r1 - r2 || c1 - c2));
    if (!seen.has(key)) {
      seen.add(key);
      result.push(shape);
    }
    current = current.map(([r, c]) => [c, -r]);
  }
  return result;
}

// Identifica la forma de una pieza sin importar su posición ni su giro.
function shapeKey(cells) {
  const keys = orientations(cells).map((shape) =>
    JSON.stringify([...shape].sort(([r1, c1], [r2, c2]) => r1 - r2 || c1 - c2))
  );
  return keys.sort()[0];
}

// Código de un Web Worker que resuelve el problema que recibe. Se arma a partir de estas mismas
// funciones porque el navegador no deja cargar un worker desde un archivo al abrir la página
// con doble clic. Toda función que use `solve` debe estar en esta lista.
function workerSource() {
  const functions = [solve, place, orientations, shapeKey].map(String).join('\n');
  return `${functions}\nonmessage = (e) => postMessage(solve(e.data));`;
}

if (typeof module !== 'undefined') module.exports = { solve, workerSource };
