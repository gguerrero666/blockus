function validatePiece(cells) {
  if (cells.length === 0) {
    return { ok: false, message: 'Marca al menos una celda para formar la pieza.' };
  }

  // Recorre desde la primera celda avanzando solo por los lados (arriba, abajo, izquierda, derecha).
  const remaining = new Set(cells.map(([r, c]) => `${r},${c}`));
  const pending = [cells[0]];
  remaining.delete(`${cells[0][0]},${cells[0][1]}`);
  while (pending.length > 0) {
    const [r, c] = pending.pop();
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (remaining.delete(`${nr},${nc}`)) pending.push([nr, nc]);
    }
  }

  if (remaining.size > 0) {
    return { ok: false, message: 'Las celdas de la pieza deben estar conectadas por sus lados.' };
  }
  return { ok: true };
}

function validatePieceList(pieces) {
  if (pieces.length === 0) {
    return { ok: false, message: 'Añade al menos una pieza.' };
  }
  return { ok: true };
}

if (typeof module !== 'undefined') module.exports = { validatePiece, validatePieceList };
