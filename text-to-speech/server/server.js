import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "20kb" }));

const voices = [
  { name: "af_heart", label: "Heart · Female · American", language: "en-US" },
  { name: "af_bella", label: "Bella · Female · American", language: "en-US" },
  { name: "af_nicole", label: "Nicole · Female · American", language: "en-US" },
  { name: "af_sarah", label: "Sarah · Female · American", language: "en-US" },
  { name: "af_sky", label: "Sky · Female · American", language: "en-US" },
  { name: "am_michael", label: "Michael · Male · American", language: "en-US" },
  { name: "am_fenrir", label: "Fenrir · Male · American", language: "en-US" },
  { name: "am_puck", label: "Puck · Male · American", language: "en-US" },
  { name: "bf_emma", label: "Emma · Female · British", language: "en-GB" },
  { name: "bf_isabella", label: "Isabella · Female · British", language: "en-GB" },
  { name: "bm_george", label: "George · Male · British", language: "en-GB" },
  { name: "bm_fable", label: "Fable · Male · British", language: "en-GB" },
  { name: "bm_daniel", label: "Daniel · Male · British", language: "en-GB" }
];

app.get("/api/health", (_req, res) => {
  res.json({ success: true, service: "Voxly support API", ttsEngine: "Kokoro runs locally in the browser" });
});

app.get("/api/voices", (req, res) => {
  const language = req.query.language;
  res.json({ voices: language ? voices.filter((voice) => voice.language === language) : voices });
});

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));
app.listen(PORT, () => console.log(`Voxly support API running at http://localhost:${PORT}`));
