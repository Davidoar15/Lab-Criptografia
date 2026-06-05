import { SPANISH_ALPHABET, SPANISH_ALPHABET_UPPER, mod } from "../utils/text.js";

const ALPHABET_LENGTH = SPANISH_ALPHABET.length;

const LOWER_INDEX = new Map(
  [...SPANISH_ALPHABET].map((char, index) => [char, index])
);

const UPPER_INDEX = new Map(
  [...SPANISH_ALPHABET_UPPER].map((char, index) => [char, index])
);

function shiftCharacter(char, shift) {
  if (LOWER_INDEX.has(char)) {
    const index = LOWER_INDEX.get(char);
    return SPANISH_ALPHABET[mod(index + shift, ALPHABET_LENGTH)];
  }

  if (UPPER_INDEX.has(char)) {
    const index = UPPER_INDEX.get(char);
    return SPANISH_ALPHABET_UPPER[mod(index + shift, ALPHABET_LENGTH)];
  }

  return char;
}

export function encryptCaesar(text, shift) {
  const normalizedShift = Number(shift) || 0;
  return [...text].map((char) => shiftCharacter(char, normalizedShift)).join("");
}

export function decryptCaesar(text, shift) {
  const normalizedShift = Number(shift) || 0;
  return encryptCaesar(text, -normalizedShift);
}
