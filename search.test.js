const { test } = require('node:test');
const assert = require('node:assert');
const { createSearch } = require('./search.js');

// Dobles de prueba: un worker que responde cuando el test lo decide y un reloj que se avanza a mano.
function setup() {
  const workers = [];
  const createWorker = () => {
    const worker = {
      received: null,
      terminated: false,
      postMessage(data) { this.received = data; },
      terminate() { this.terminated = true; },
      // Como un Worker real: una vez terminado ya no entrega mensajes.
      reply(data) { if (!this.terminated) this.onmessage({ data }); },
      fail() { if (!this.terminated && this.onerror) this.onerror({ message: 'fallo de prueba' }); },
    };
    workers.push(worker);
    return worker;
  };

  let now = 0;
  let timers = [];
  const clock = {
    setTimeout(fn, ms) { const timer = { fn, at: now + ms }; timers.push(timer); return timer; },
    clearTimeout(timer) { timers = timers.filter((t) => t !== timer); },
    advance(ms) {
      now += ms;
      const due = timers.filter((t) => t.at <= now);
      timers = timers.filter((t) => t.at > now);
      due.forEach((t) => t.fn());
    },
  };

  const results = [];
  const search = createSearch({ createWorker, setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout });
  return { search, workers, clock, results, onResult: (r) => results.push(r) };
}

const problem = { rows: 1, cols: 2, pieces: [{ name: 'D', cells: [[0, 0], [0, 1]] }] };
const solution = [{ name: 'D', cells: [[0, 0], [0, 1]] }];

test('entrega la solución cuando el worker responde antes del límite', () => {
  const { search, workers, results, onResult } = setup();

  search.search(problem, onResult);
  assert.deepStrictEqual(workers[0].received, problem);
  workers[0].reply(solution);

  assert.deepStrictEqual(results, [{ status: 'solved', solution }]);
});

test('informa "sin solución" cuando el worker responde que no la hay', () => {
  const { search, workers, results, onResult } = setup();

  search.search(problem, onResult);
  workers[0].reply(null);

  assert.deepStrictEqual(results, [{ status: 'none' }]);
});

test('a los 10 segundos sin respuesta, termina el worker e informa tiempo agotado', () => {
  const { search, workers, clock, results, onResult } = setup();

  search.search(problem, onResult);
  clock.advance(9999);
  assert.deepStrictEqual(results, [], 'antes de los 10 segundos no debe informar nada');
  assert.strictEqual(workers[0].terminated, false);

  clock.advance(1);
  assert.deepStrictEqual(results, [{ status: 'timeout' }]);
  assert.strictEqual(workers[0].terminated, true);
});

test('si el worker responde a tiempo, después no llega el aviso de tiempo agotado', () => {
  const { search, workers, clock, results, onResult } = setup();

  search.search(problem, onResult);
  workers[0].reply(solution);
  clock.advance(10000);

  assert.deepStrictEqual(results, [{ status: 'solved', solution }]);
  assert.strictEqual(workers[0].terminated, true, 'el worker debe quedar terminado tras responder');
});

test('una búsqueda nueva cancela la anterior, y el resultado de la vieja ya no llega', () => {
  const { search, workers, clock } = setup();
  const oldResults = [];
  const newResults = [];

  search.search(problem, (r) => oldResults.push(r));
  clock.advance(6000);
  search.search(problem, (r) => newResults.push(r));
  assert.strictEqual(workers[0].terminated, true, 'el worker anterior debe quedar terminado');

  workers[0].reply(solution);
  clock.advance(4000); // aquí vencería el límite de la búsqueda vieja
  workers[1].reply(null);

  assert.deepStrictEqual(oldResults, []);
  assert.deepStrictEqual(newResults, [{ status: 'none' }]);
});

test('cancelar la búsqueda termina el worker y no informa nada', () => {
  const { search, workers, clock, results, onResult } = setup();

  search.search(problem, onResult);
  search.cancel();
  assert.strictEqual(workers[0].terminated, true);

  workers[0].reply(solution);
  clock.advance(10000);

  assert.deepStrictEqual(results, []);
});

test('si el worker falla, termina la búsqueda e informa del error sin esperar los 10 segundos', () => {
  const { search, workers, clock, results, onResult } = setup();

  search.search(problem, onResult);
  workers[0].fail();
  assert.deepStrictEqual(results, [{ status: 'error' }]);
  assert.strictEqual(workers[0].terminated, true);

  clock.advance(10000);
  assert.deepStrictEqual(results, [{ status: 'error' }], 'después no debe llegar el tiempo agotado');
});

test('si no se puede crear el worker, informa del error', () => {
  const results = [];
  const search = createSearch({
    createWorker: () => { throw new Error('no se pudo crear'); },
    setTimeout: () => assert.fail('no debe programar el límite'),
    clearTimeout: () => {},
  });

  search.search(problem, (r) => results.push(r));

  assert.deepStrictEqual(results, [{ status: 'error' }]);
});
