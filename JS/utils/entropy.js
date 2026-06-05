/**
 * Calcula la entropía de Shannon del texto a partir de sus bytes UTF-8.
 * Esto sirve para comparar la dispersión de los caracteres visibles del resultado.
 */
export function calculateShannonEntropy(text) {
  if (!text) return 0;

  const bytes = new TextEncoder().encode(text);
  const counts = new Map();

  for (const byte of bytes)
    counts.set(byte, (counts.get(byte) ?? 0) + 1);

  const total = bytes.length;
  let entropy = 0;

  for (const count of counts.values()) {
    const p = count / total;
    entropy -= p * Math.log2(p);
  }

  return entropy;
}
