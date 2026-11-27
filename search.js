const LIMIT_MS = 10000;

function createSearch({ createWorker, setTimeout, clearTimeout }) {
  // Cierra la búsqueda en curso: sin worker ni temporizador, ya no puede informar nada.
  let stopCurrent = () => {};

  return {
    cancel() {
      stopCurrent();
    },

    search(problem, onResult) {
      stopCurrent();
      let worker;
      try {
        worker = createWorker();
      } catch {
        onResult({ status: 'error' });
        return;
      }
      const timer = setTimeout(() => {
        stopCurrent();
        onResult({ status: 'timeout' });
      }, LIMIT_MS);
      stopCurrent = () => {
        clearTimeout(timer);
        worker.terminate();
      };
      worker.onmessage = (e) => {
        stopCurrent();
        onResult(e.data ? { status: 'solved', solution: e.data } : { status: 'none' });
      };
      worker.onerror = () => {
        stopCurrent();
        onResult({ status: 'error' });
      };
      worker.postMessage(problem);
    },
  };
}

if (typeof module !== 'undefined') module.exports = { createSearch };
