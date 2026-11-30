const { test } = require('node:test');
const assert = require('node:assert');
const { createDrag } = require('./drag.js');

// Doble de prueba: un bote de basura que recuerda si está a la vista y ocupa el cuadro de 200 a 250.
function setup() {
  const trash = {
    visible: false,
    show() { this.visible = true; },
    hide() { this.visible = false; },
    contains({ x, y }) { return x >= 200 && x <= 250 && y >= 200 && y <= 250; },
  };
  const removed = [];
  const drag = createDrag({ trash, removePiece: (index) => removed.push(index) });
  return { drag, trash, removed };
}

test('al arrastrar una pieza aparece el bote de basura', () => {
  const { drag, trash } = setup();

  drag.down(1, { x: 100, y: 100 });
  drag.move({ x: 140, y: 100 });

  assert.strictEqual(trash.visible, true);
});

test('al soltarla sobre el bote, la quita y el bote desaparece', () => {
  const { drag, trash, removed } = setup();

  drag.down(1, { x: 100, y: 100 });
  drag.move({ x: 220, y: 230 });
  drag.up({ x: 220, y: 230 });

  assert.deepStrictEqual(removed, [1]);
  assert.strictEqual(trash.visible, false);
});

test('al soltarla fuera del bote, no la quita y el bote desaparece', () => {
  const { drag, trash, removed } = setup();

  drag.down(1, { x: 100, y: 100 });
  drag.move({ x: 220, y: 230 }); // pasa por encima del bote...
  drag.move({ x: 300, y: 230 });
  drag.up({ x: 300, y: 230 }); // ...pero se suelta fuera

  assert.deepStrictEqual(removed, []);
  assert.strictEqual(trash.visible, false);
});

test('un toque sin arrastrar no muestra el bote ni quita la pieza', () => {
  const { drag, trash, removed } = setup();

  drag.down(1, { x: 100, y: 100 });
  drag.move({ x: 105, y: 105 }); // unos 7 px: el temblor normal de un dedo
  assert.strictEqual(trash.visible, false);
  drag.up({ x: 105, y: 105 });

  assert.deepStrictEqual(removed, []);
  assert.strictEqual(trash.visible, false);
});

test('si no llegó a arrastrarse, soltar sobre el bote no quita la pieza', () => {
  const { drag, removed } = setup();

  drag.down(1, { x: 100, y: 100 });
  drag.up({ x: 220, y: 230 }); // sin movimiento previo, por ejemplo tras girar la rueda

  assert.deepStrictEqual(removed, []);
});

test('mientras se arrastra una pieza, pulsar otra no cambia cuál se quita', () => {
  const { drag, removed } = setup();

  drag.down(1, { x: 100, y: 100 });
  drag.move({ x: 220, y: 230 });
  drag.down(2, { x: 300, y: 100 }); // segundo puntero sobre otra pieza
  drag.up({ x: 220, y: 230 });

  assert.deepStrictEqual(removed, [1]);
});

test('si el arrastre se interrumpe, no la quita y el bote desaparece', () => {
  const { drag, trash, removed } = setup();

  drag.down(1, { x: 100, y: 100 });
  drag.move({ x: 220, y: 230 }); // incluso si ya estaba encima del bote
  drag.cancel();

  assert.deepStrictEqual(removed, []);
  assert.strictEqual(trash.visible, false);
});

test('después de soltar, mover el mouse no vuelve a mostrar el bote', () => {
  const { drag, trash } = setup();

  drag.down(1, { x: 100, y: 100 });
  drag.move({ x: 140, y: 100 });
  drag.up({ x: 140, y: 100 });
  drag.move({ x: 180, y: 100 }); // sin el botón pulsado

  assert.strictEqual(trash.visible, false);
});

test('después de una interrupción, mover el mouse no vuelve a mostrar el bote', () => {
  const { drag, trash } = setup();

  drag.down(1, { x: 100, y: 100 });
  drag.move({ x: 140, y: 100 });
  drag.cancel();
  drag.move({ x: 180, y: 100 }); // sin el botón pulsado

  assert.strictEqual(trash.visible, false);
});
