function outlineEdges(cells) {
  const edges = [];
  for (const [r, c] of cells) {
    edges.push([[r, c], [r, c + 1]]);
    edges.push([[r + 1, c], [r + 1, c + 1]]);
    edges.push([[r, c], [r + 1, c]]);
    edges.push([[r, c + 1], [r + 1, c + 1]]);
  }
  // Un lado que aparece dos veces lo comparten dos celdas de la pieza: es interior.
  const count = new Map();
  for (const edge of edges) {
    const key = JSON.stringify(edge);
    count.set(key, (count.get(key) || 0) + 1);
  }
  return edges.filter((edge) => count.get(JSON.stringify(edge)) === 1);
}

if (typeof module !== 'undefined') module.exports = { outlineEdges };
