const listeners = new Set();

export function notify(message, type = "info") {
  listeners.forEach((listener) => listener({ message, type }));
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
