// Piezas del Problema 1 de problem.md
const pieces = [
  { name: 'T', cells: [[0, 0], [0, 1], [0, 2], [1, 1]] },
  { name: 'S', cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  { name: 'D', cells: [[0, 0], [0, 1]] },
];

const CELL = 60;
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const message = document.getElementById('message');

function drawBoard(problem, solution) {
  canvas.width = problem.cols * CELL;
  canvas.height = problem.rows * CELL;

  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#4a90d9';
  for (const piece of solution) {
    for (const [r, c] of piece.cells) {
      ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
    }
  }

  ctx.strokeStyle = '#333';
  for (let r = 0; r <= problem.rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * CELL);
    ctx.lineTo(canvas.width, r * CELL);
    ctx.stroke();
  }
  for (let c = 0; c <= problem.cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * CELL, 0);
    ctx.lineTo(c * CELL, canvas.height);
    ctx.stroke();
  }

  ctx.strokeStyle = '#111';
  ctx.lineWidth = 4;
  ctx.lineCap = 'square';
  for (const piece of solution) {
    for (const [[r1, c1], [r2, c2]] of outlineEdges(piece.cells)) {
      ctx.beginPath();
      ctx.moveTo(c1 * CELL, r1 * CELL);
      ctx.lineTo(c2 * CELL, r2 * CELL);
      ctx.stroke();
    }
  }
  ctx.lineWidth = 1;
}

// La búsqueda corre en un Web Worker para no congelar la página.
const workerUrl = URL.createObjectURL(new Blob([workerSource()], { type: 'text/javascript' }));
const search = createSearch({
  createWorker: () => new Worker(workerUrl),
  setTimeout,
  clearTimeout,
});

function showMessage(text) {
  canvas.style.display = 'none';
  message.textContent = text;
}

// Mientras se busca, el problema no se puede cambiar (tamaño ni piezas):
// así el resultado siempre corresponde a lo que se ve en pantalla.
function setEditingLocked(locked) {
  document.getElementById('rows').disabled = locked;
  document.getElementById('cols').disabled = locked;
  document.getElementById('add-piece').disabled = locked;
  document.getElementById('solve').disabled = locked;
  document.getElementById('draw').classList.toggle('locked', locked);
  document.getElementById('piece-list').classList.toggle('locked', locked);
}

function run() {
  const size = validateSize(
    Number(document.getElementById('rows').value),
    Number(document.getElementById('cols').value)
  );
  if (!size.ok) {
    search.cancel();
    setEditingLocked(false);
    showMessage(size.message);
    return;
  }
  const list = validatePieceList(pieces);
  if (!list.ok) {
    showMessage(list.message);
    return;
  }

  const problem = { rows: size.rows, cols: size.cols, pieces };
  showMessage('Buscando solución…');
  // Antes de buscar: si el worker no se puede crear, el resultado llega de inmediato.
  setEditingLocked(true);
  search.search(problem, (result) => {
    setEditingLocked(false);
    if (result.status === 'solved') {
      canvas.style.display = '';
      message.textContent = '';
      drawBoard(problem, result.solution);
    } else if (result.status === 'none') {
      showMessage('Este problema no tiene solución.');
    } else if (result.status === 'timeout') {
      showMessage('No se encontró solución en 10 segundos.');
    } else {
      showMessage('La búsqueda falló. Prueba con menos piezas o un tablero más pequeño.');
    }
  });
}

// Editor de piezas: cuadrícula de dibujo de 5x5 y lista de piezas del problema.
const DRAW_SIZE = 5;
const MINI = 14;
const MINI_PAD = 2;
const drawGrid = document.getElementById('draw');
const pieceMessage = document.getElementById('piece-message');
const pieceList = document.getElementById('piece-list');

for (let i = 0; i < DRAW_SIZE * DRAW_SIZE; i++) {
  const cell = document.createElement('div');
  cell.addEventListener('click', () => cell.classList.toggle('on'));
  drawGrid.appendChild(cell);
}

function markedCells() {
  return [...drawGrid.children]
    .map((cell, i) => (cell.classList.contains('on') ? [Math.floor(i / DRAW_SIZE), i % DRAW_SIZE] : null))
    .filter(Boolean);
}

function renderPieceList() {
  pieceList.innerHTML = '';
  for (const [index, piece] of pieces.entries()) {
    const mini = document.createElement('canvas');
    const rows = Math.max(...piece.cells.map(([r]) => r)) + 1;
    const cols = Math.max(...piece.cells.map(([, c]) => c)) + 1;
    mini.width = cols * MINI + 2 * MINI_PAD;
    mini.height = rows * MINI + 2 * MINI_PAD;
    const miniCtx = mini.getContext('2d');
    // Margen para que los bordes exteriores no queden recortados.
    miniCtx.translate(MINI_PAD, MINI_PAD);
    miniCtx.fillStyle = '#4a90d9';
    for (const [r, c] of piece.cells) miniCtx.fillRect(c * MINI, r * MINI, MINI, MINI);
    miniCtx.strokeStyle = '#111';
    miniCtx.lineWidth = 2;
    for (const [[r1, c1], [r2, c2]] of outlineEdges(piece.cells)) {
      miniCtx.beginPath();
      miniCtx.moveTo(c1 * MINI, r1 * MINI);
      miniCtx.lineTo(c2 * MINI, r2 * MINI);
      miniCtx.stroke();
    }
    const remove = document.createElement('button');
    const icon = document.createElement('img');
    icon.src = 'trash.png';
    icon.alt = 'Quitar pieza';
    remove.appendChild(icon);
    remove.title = 'Quitar pieza';
    // El segundo clic de un doble clic caería sobre la pieza que ocupa el hueco: se ignora.
    remove.addEventListener('click', (e) => {
      if (e.detail <= 1) removePiece(index);
    });
    const item = document.createElement('div');
    item.className = 'piece';
    item.append(mini, remove);
    pieceList.appendChild(item);
  }
}

function removePiece(index) {
  pieces.splice(index, 1);
  renderPieceList();
  showMessage('Pulsa "Resolver" para calcular la solución con las piezas actuales.');
}

function addPiece() {
  const cells = markedCells();
  const result = validatePiece(cells);
  if (!result.ok) {
    pieceMessage.textContent = result.message;
    return;
  }
  pieceMessage.textContent = '';
  const minR = Math.min(...cells.map(([r]) => r));
  const minC = Math.min(...cells.map(([, c]) => c));
  pieces.push({
    name: `P${pieces.length + 1}`,
    cells: cells.map(([r, c]) => [r - minR, c - minC]),
  });
  [...drawGrid.children].forEach((cell) => cell.classList.remove('on'));
  renderPieceList();
  // La solución en pantalla, o la que se está buscando, ya no corresponde a las piezas actuales.
  search.cancel();
  setEditingLocked(false);
  showMessage('Pulsa "Resolver" para calcular la solución con las piezas actuales.');
}

document.getElementById('add-piece').addEventListener('click', addPiece);
document.getElementById('solve').addEventListener('click', run);
renderPieceList();
run();
