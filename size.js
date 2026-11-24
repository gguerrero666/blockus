function validateSize(rows, cols) {
  const valid = (n) => Number.isInteger(n) && n >= 1 && n <= 20;
  if (!valid(rows) || !valid(cols)) {
    return { ok: false, message: 'Filas y columnas deben ser enteros entre 1 y 20.' };
  }
  return { ok: true, rows, cols };
}

if (typeof module !== 'undefined') module.exports = { validateSize };
