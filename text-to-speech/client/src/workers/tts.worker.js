import { KokoroTTS } from "kokoro-js";

const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
let enginePromise;

async function loadEngine() {
  if (!enginePromise) {
    enginePromise = KokoroTTS.from_pretrained(MODEL_ID, {
      dtype: "q8",
      device: "wasm",
      progress_callback: (progress) => {
        const percent = typeof progress?.progress === "number" ? Math.round(progress.progress) : null;
        self.postMessage({
          type: "download-progress",
          percent,
          file: progress?.file || progress?.name || "Downloading model files"
        });
      }
    });
  }
  return enginePromise;
}

self.addEventListener("message", async (event) => {
  const { type, text, voice, speed } = event.data || {};
  try {
    if (type === "load") {
      const tts = await loadEngine();
      self.postMessage({ type: "ready", voices: tts.voices || {} });
    }
    if (type === "generate") {
      const tts = await loadEngine();
      self.postMessage({ type: "generating" });
      const audio = await tts.generate(text, { voice, speed });
      self.postMessage({ type: "complete", audioBlob: audio.toBlob() });
    }
  } catch (error) {
    enginePromise = undefined;
    self.postMessage({ type: "error", message: error?.message || "Kokoro could not generate speech." });
  }
});
