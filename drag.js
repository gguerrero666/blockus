// Arrastre de una pieza hacia el bote de basura, sin saber nada de la pantalla.
// Con menos movimiento que este se considera un toque, no un arrastre.
const DRAG_PX = 8;

function createDrag({ trash, removePiece }) {
  let dragged;
  let start;
  let dragging = false;

  return {
    down(index, point) {
      if (start) return; // ya hay una pieza pulsada
      dragged = index;
      start = point;
      dragging = false;
    },
    move({ x, y }) {
      if (!start) return; // no hay ninguna pieza pulsada
      if (Math.hypot(x - start.x, y - start.y) < DRAG_PX) return;
      dragging = true;
      trash.show();
    },
    up(point) {
      start = undefined;
      trash.hide();
      if (dragging && trash.contains(point)) removePiece(dragged);
    },
    // El sistema interrumpió el gesto: nunca se quita nada.
    cancel() {
      start = undefined;
      trash.hide();
    },
  };
}

if (typeof module !== 'undefined') module.exports = { createDrag };
