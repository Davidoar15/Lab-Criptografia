/**
 * Utilidades de texto y codificación para el proyecto.
 * Mantienen la lógica de conversión fuera de los algoritmos.
 */

export const SPANISH_ALPHABET = "abcdefghijklmnñopqrstuvwxyz";
export const SPANISH_ALPHABET_UPPER = SPANISH_ALPHABET.toUpperCase();

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function mod(n, m) {
  return ((n % m) + m) % m;
}

export function stringToBytes(text) {
  return encoder.encode(text);
}

export function bytesToString(bytes) {
  return decoder.decode(bytes);
}

export function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

export function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i += 1)
    bytes[i] = binary.charCodeAt(i);

  return bytes;
}

export function textToBitArray(text, requiredBits = 80) {
  const bytes = stringToBytes(text);
  const bits = [];

  for (const byte of bytes) {
    for (let bit = 7; bit >= 0; bit -= 1)
      bits.push((byte >> bit) & 1);
  }

  if (bits.length > requiredBits)
    return bits.slice(0, requiredBits);

  while (bits.length < requiredBits)
    bits.push(0);

  return bits;
}

export function normalizeBitInput(input, requiredBits = 80) {
  if (typeof input === "string")
    return textToBitArray(input, requiredBits);

  if (Array.isArray(input) || ArrayBuffer.isView(input)) {
    const bits = Array.from(input, (value) => (Number(value) ? 1 : 0));

    if (bits.length > requiredBits)
      return bits.slice(0, requiredBits);

    while (bits.length < requiredBits)
      bits.push(0);

    return bits;
  }

  throw new TypeError("La clave o IV deben ser una cadena o un arreglo de bits.");
}

export function sanitizeLettersOnly(text) {
  return text.replace(/[^a-zA-ZñÑ]/g, "");
}
