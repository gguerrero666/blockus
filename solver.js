function solve(problem) {
  return place(problem, problem.pieces, [], new Set());
}

function place(problem, remaining, placed, occupied) {
  if (remaining.length === 0) return placed;
  for (const piece of remaining) {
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
          const result = place(problem, rest, [...placed, { name: piece.name, cells }], next);
          if (result) return result;
        }
      }
    }
  }
  return null;
}

// Las 4 orientaciones (0°, 90°, 180°, 270°), cada una con su fila y columna mínimas en 0.
function orientations(cells) {
  const result = [];
  let current = cells;
  for (let i = 0; i < 4; i++) {
    const minR = Math.min(...current.map(([r]) => r));
    const minC = Math.min(...current.map(([, c]) => c));
    result.push(current.map(([r, c]) => [r - minR, c - minC]));
    current = current.map(([r, c]) => [c, -r]);
  }
  return result;
}

if (typeof module !== 'undefined') module.exports = { solve };
