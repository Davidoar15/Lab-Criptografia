import { encryptCaesar } from "./algorithms/caesar.js";
import { encryptVigenere } from "./algorithms/vigenere.js";
import { Trivium } from "./algorithms/trivium.js";
import { calculateShannonEntropy } from "./utils/entropy.js";
import { measureExecution } from "./utils/timer.js";

const app = document.getElementById("app-shell");
const algorithmSelect = document.getElementById("algorithmSelect");
const caesarControls = document.getElementById("caesarControls");
const vigenereControls = document.getElementById("vigenereControls");
const triviumControls = document.getElementById("triviumControls");
const caesarShiftInput = document.getElementById("caesarShift");
const vigenereKeyInput = document.getElementById("vigenereKey");
const fileInput = document.getElementById("fileInput");
const clearFileBtn = document.getElementById("clearFileBtn");
const fileStatus = document.getElementById("fileStatus");
const plainTextArea = document.getElementById("plainText");
const cipherTextArea = document.getElementById("cipherText");
const encryptBtn = document.getElementById("encryptBtn");
const exportBtn = document.getElementById("exportBtn");
const entropyBtn = document.getElementById("entropyBtn");
const entropyValue = document.getElementById("entropyValue");
const timeValue = document.getElementById("timeValue");
const outputStatus = document.getElementById("outputStatus");

const state = {
  fileName: "",
  plainText: "",
  cipherText: "",
  algorithm: "",
  fileLoaded: false,
};

function showOnlySelectedControls(selectedAlgorithm) {
  caesarControls.classList.toggle("hidden", selectedAlgorithm !== "caesar");
  vigenereControls.classList.toggle("hidden", selectedAlgorithm !== "vigenere");
  triviumControls.classList.toggle("hidden", selectedAlgorithm !== "trivium");
}

function getCurrentAlgorithmInputIsValid() {
  if (!state.algorithm) return false;

  if (!state.fileLoaded || !state.plainText)
    return false;

  if (state.algorithm === "vigenere")
    return vigenereKeyInput.value.trim().length > 0;

  return true;
}

function refreshButtons() {
  encryptBtn.disabled = !getCurrentAlgorithmInputIsValid();
  exportBtn.disabled = !state.cipherText;
  entropyBtn.disabled = !state.cipherText;
}

function setStatus(message, kind = "info") {
  outputStatus.textContent = message;
  outputStatus.style.color = kind === "error" ? "#f87171" : "#94a3b8";
}

function resetCipherOutput() {
  state.cipherText = "";
  cipherTextArea.value = "";
  entropyValue.textContent = "—";
  timeValue.textContent = "—";
  refreshButtons();
}

function handleAlgorithmChange() {
  state.algorithm = algorithmSelect.value;
  showOnlySelectedControls(state.algorithm);
  resetCipherOutput();

  if (!state.algorithm) {
    setStatus("Esperando que selecciones un algoritmo.");
    encryptBtn.disabled = true;
    return;
  }

  if (state.algorithm === "caesar") {
    setStatus("Algoritmo César seleccionado. Ajustá el corrimiento y cargá el archivo.");
  } else if (state.algorithm === "vigenere") {
    setStatus("Algoritmo Vigenère seleccionado. Escribí una clave y cargá el archivo.");
  } else {
    setStatus("TRIVIUM seleccionado. La clave e IV internos se usan de forma didáctica.");
  }

  refreshButtons();
}

function validateTxtFile(file) {
  if (!file) return false;

  const hasTxtExtension = file.name.toLowerCase().endsWith(".txt");
  const looksLikeText = file.type === "text/plain" || file.type === "";
  return hasTxtExtension && looksLikeText;
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
    reader.readAsText(file, "UTF-8");
  });
}

async function handleFileSelection() {
  const file = fileInput.files?.[0];

  if (!file) {
    state.fileLoaded = false;
    state.fileName = "";
    state.plainText = "";
    plainTextArea.value = "";
    fileStatus.textContent = "Ningún archivo cargado todavía.";

    setStatus("Esperando un archivo .txt.");
    resetCipherOutput();
    refreshButtons();
    return;
  }

  if (!validateTxtFile(file)) {
    fileInput.value = "";
    state.fileLoaded = false;
    state.plainText = "";
    plainTextArea.value = "";
    fileStatus.textContent = "Solo se aceptan archivos .txt de texto plano.";

    setStatus("El archivo seleccionado no es válido.", "error");
    resetCipherOutput();
    refreshButtons();
    return;
  }

  try {
    const text = await readFileAsText(file);
    state.fileLoaded = true;
    state.fileName = file.name;
    state.plainText = text;
    plainTextArea.value = text;
    fileStatus.textContent = `Archivo cargado: ${file.name}`;
    clearFileBtn.disabled = false;

    setStatus(`Archivo listo: ${file.name}`);
    resetCipherOutput();
    refreshButtons();
  } catch (error) {
    state.fileLoaded = false;
    state.fileName = "";
    state.plainText = "";
    plainTextArea.value = "";
    fileStatus.textContent = "No se pudo leer el archivo.";

    setStatus(error.message, "error");
    resetCipherOutput();
    refreshButtons();
  }
}

function clearLoadedFile() {
  fileInput.value = "";

  state.fileLoaded = false;
  state.fileName = "";
  state.plainText = "";
  state.cipherText = "";

  plainTextArea.value = "";
  cipherTextArea.value = "";

  fileStatus.textContent = "Ningún archivo cargado todavía.";
  entropyValue.textContent = "—";
  timeValue.textContent = "—";

  clearFileBtn.disabled = true;

  setStatus("Archivo descartado.");
  refreshButtons();
}

function encryptContent() {
  if (!getCurrentAlgorithmInputIsValid()) {
    setStatus("Faltan datos para cifrar.", "error");
    return;
  }

  let result = "";
  let elapsed = 0;

  try {
    const execution = measureExecution(() => {

      if (state.algorithm === "caesar") {
        return encryptCaesar(
          state.plainText,
          Number(caesarShiftInput.value)
        );
      }

      if (state.algorithm === "vigenere") {
        return encryptVigenere(
          state.plainText,
          vigenereKeyInput.value
        );
      }

      if (state.algorithm === "trivium") {
        const trivium = new Trivium();
        return trivium.encrypt(state.plainText);
      }

      throw new Error("Algoritmo no reconocido.");

    });

    result = execution.result;
    elapsed = execution.elapsed;

    const micros = elapsed * 1000;

    state.cipherText = result;
    cipherTextArea.value = result;
    entropyValue.textContent = "—";
    timeValue.textContent = `${elapsed.toFixed(3)} ms (${micros.toFixed(0)} µs)`;

    setStatus("Cifrado generado correctamente.");
    refreshButtons();
  } catch (error) {
    state.cipherText = "";
    cipherTextArea.value = "";
    entropyValue.textContent = "—";

    setStatus(error.message, "error");
    refreshButtons();
  }
}

function exportCipherText() {
  if (!state.cipherText) return;

  const blob = new Blob([state.cipherText], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = state.fileName
    ? `${state.fileName.replace(/\.txt$/i, "")}_cifrado.txt`
    : "texto_cifrado.txt";

  anchor.click();

  URL.revokeObjectURL(url);
  setStatus("Archivo cifrado exportado.");
}

function calculateEntropy() {
  if (!state.cipherText) return;

  const entropy = calculateShannonEntropy(state.cipherText);
  entropyValue.textContent = `${entropy.toFixed(4)}`;
  setStatus("Entropía calculada.");
}

function handleFormInput() {
  refreshButtons();
}

function initialize() {
  showOnlySelectedControls("");
  setStatus("Esperando que selecciones un algoritmo.");

  algorithmSelect.addEventListener("change", handleAlgorithmChange);
  fileInput.addEventListener("change", handleFileSelection);
  clearFileBtn.addEventListener("click", clearLoadedFile);
  caesarShiftInput.addEventListener("input", handleFormInput);
  vigenereKeyInput.addEventListener("input", handleFormInput);
  encryptBtn.addEventListener("click", encryptContent);
  exportBtn.addEventListener("click", exportCipherText);
  entropyBtn.addEventListener("click", calculateEntropy);

  clearFileBtn.disabled = true;
  refreshButtons();
}

initialize();
