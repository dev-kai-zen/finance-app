type DatabaseReplacementListener = () => void;

const listeners = new Set<DatabaseReplacementListener>();
let replacementGeneration = 0;

export function getDatabaseReplacementGeneration(): number {
  return replacementGeneration;
}

export function subscribeToDatabaseReplacement(
  listener: DatabaseReplacementListener,
): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function announceDatabaseReplacement(): void {
  replacementGeneration += 1;
  listeners.forEach((listener) => listener());
}
