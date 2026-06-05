import {
  base64ToBytes,
  bytesToBase64,
  bytesToString,
  normalizeBitInput,
  stringToBytes,
  textToBitArray,
} from "../utils/text.js";

/**
 * Implementación de TRIVIUM.
 *
 * - Mantiene el estado interno de 288 bits.
 * - Realiza la fase de inicialización de 1152 ciclos.
 * - Genera keystream bit a bit a partir de XOR/AND sobre el estado.
 *
 * Para esta demo se usa una clave e IV fijos por simplicidad didáctica.
 */
export class Trivium {
  static DEFAULT_KEY_TEXT = "TRIVIUM80K"; // 10 bytes = 80 bits
  static DEFAULT_IV_TEXT = "TRIVIUM80V";  // 10 bytes = 80 bits

  constructor(keyBits = textToBitArray(Trivium.DEFAULT_KEY_TEXT, 80), ivBits = textToBitArray(Trivium.DEFAULT_IV_TEXT, 80)) {
    this.keyBits = normalizeBitInput(keyBits, 80);
    this.ivBits = normalizeBitInput(ivBits, 80);
    this.state = new Array(288).fill(0);
    this.reset();
  }

  /**
   * Reconstruye el estado desde la clave y el IV y ejecuta el warm-up.
   * Se usa para que cada cifrado/descifrado arranque desde el mismo punto.
   */
  reset() {
    this.state.fill(0);

    // Carga de la clave en los primeros 80 bits del estado.
    for (let i = 0; i < 80; i += 1)
      this.state[i] = this.keyBits[i] ?? 0;

    // Carga del IV en la zona correspondiente del segundo registro.
    for (let i = 0; i < 80; i += 1)
      this.state[93 + i] = this.ivBits[i] ?? 0;

    // Los últimos tres bits quedan en 1 según la especificación.
    this.state[285] = 1;
    this.state[286] = 1;
    this.state[287] = 1;

    // Warm-up: 4 * 288 = 1152 iteraciones sin producir salida útil.
    for (let i = 0; i < 1152; i += 1)
      this.generateBit();
  }

  /**
   * Ejecuta una ronda de TRIVIUM.
   * Devuelve un bit de salida cuando se usa como generador de keystream.
   */
  generateBit() {
    const s = this.state;

    let t1 = s[65] ^ s[92];   // s66 XOR s93
    let t2 = s[161] ^ s[176]; // s162 XOR s177
    let t3 = s[242] ^ s[287]; // s243 XOR s288

    const z = t1 ^ t2 ^ t3;

    t1 ^= (s[90] & s[91]) ^ s[170];   // s91 AND s92 XOR s171
    t2 ^= (s[174] & s[175]) ^ s[263]; // s175 AND s176 XOR s264
    t3 ^= (s[285] & s[286]) ^ s[68];   // s286 AND s287 XOR s69

    // Desplazamiento de los tres registros con inserción de los nuevos bits.
    this.state = [
      t3,
      ...s.slice(0, 92),
      t1,
      ...s.slice(93, 176),
      t2,
      ...s.slice(177, 287),
    ];

    return z;
  }

  generateByte() {
    let value = 0;

    for (let i = 0; i < 8; i += 1)
      value = (value << 1) | this.generateBit();

    return value;
  }

  generateKeystreamBytes(length) {
    const output = new Uint8Array(length);

    for (let i = 0; i < length; i += 1)
      output[i] = this.generateByte();

    return output;
  }

  encryptBytes(plainBytes) {
    const keystream = this.generateKeystreamBytes(plainBytes.length);
    const cipherBytes = new Uint8Array(plainBytes.length);

    for (let i = 0; i < plainBytes.length; i += 1)
      cipherBytes[i] = plainBytes[i] ^ keystream[i];

    return cipherBytes;
  }

  decryptBytes(cipherBytes) {
    const keystream = this.generateKeystreamBytes(cipherBytes.length);
    const plainBytes = new Uint8Array(cipherBytes.length);

    for (let i = 0; i < cipherBytes.length; i += 1)
      plainBytes[i] = cipherBytes[i] ^ keystream[i];

    return plainBytes;
  }

  /**
   * Cifra un string UTF-8 y devuelve una salida Base64 legible.
   * Se hace reset al inicio para garantizar que el flujo sea reproducible.
   */
  encrypt(text) {
    this.reset();
    const plainBytes = stringToBytes(text);
    const cipherBytes = this.encryptBytes(plainBytes);

    return bytesToBase64(cipherBytes);
  }

  /**
   * Descifra una cadena Base64 y devuelve el texto original.
   */
  decrypt(cipherTextBase64) {
    this.reset();
    const cipherBytes = base64ToBytes(cipherTextBase64);
    const plainBytes = this.decryptBytes(cipherBytes);
    
    return bytesToString(plainBytes);
  }
}
