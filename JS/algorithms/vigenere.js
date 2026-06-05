import {
  SPANISH_ALPHABET,
  SPANISH_ALPHABET_UPPER,
  mod,
  sanitizeLettersOnly,
} from "../utils/text.js";

const ALPHABET_LENGTH = SPANISH_ALPHABET.length;

const LOWER_INDEX = new Map(
  [...SPANISH_ALPHABET].map((char, index) => [char, index])
);

const UPPER_INDEX = new Map(
  [...SPANISH_ALPHABET_UPPER].map((char, index) => [char, index])
);

function getShiftFromKeyChar(char) {
  if (LOWER_INDEX.has(char))
    return LOWER_INDEX.get(char);

  if (UPPER_INDEX.has(char))
    return UPPER_INDEX.get(char);

  return null;
}

function processVigenere(text, key, direction = 1) {
  const cleanKey = sanitizeLettersOnly(key);

  if (!cleanKey)
    throw new Error("La clave de Vigenère no puede quedar vacía.");

  const keyChars = [...cleanKey];
  let keyIndex = 0;

  return [...text].map((char) => {
    const lowerShift = LOWER_INDEX.get(char);
    const upperShift = UPPER_INDEX.get(char);

    if (lowerShift === undefined && upperShift === undefined)
      return char;

    const keyChar = keyChars[keyIndex % keyChars.length];
    const keyShift = getShiftFromKeyChar(keyChar);
    keyIndex += 1;

    const currentShift = lowerShift !== undefined ? lowerShift : upperShift;
    const shiftedIndex = mod(currentShift + direction * keyShift, ALPHABET_LENGTH);

    return lowerShift !== undefined
      ? SPANISH_ALPHABET[shiftedIndex]
      : SPANISH_ALPHABET_UPPER[shiftedIndex];
  }).join("");
}

export function encryptVigenere(text, key) {
  return processVigenere(text, key, 1);
}

export function decryptVigenere(text, key) {
  return processVigenere(text, key, -1);
}
