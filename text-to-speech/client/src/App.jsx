import { useEffect, useRef, useState } from "react";
import {
  AudioLines, Sparkles, WandSparkles, ShieldCheck, AlertCircle,
  Cpu, DownloadCloud, Gauge, RotateCcw, Info, CheckCircle2
} from "lucide-react";
import TextInput from "./components/TextInput.jsx";
import VoiceSettings from "./components/VoiceSettings.jsx";
import AudioPlayer from "./components/AudioPlayer.jsx";

const MAX_LENGTH = 3000;
const DEFAULT_TEXT = "Hello! Welcome to Voxly, your personal text-to-speech studio. Turn your words into a natural-sounding voice with Kokoro AI.";

export default function App() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [language, setLanguage] = useState("en-US");
  const [voice, setVoice] = useState("af_heart");
  const [speakingRate, setSpeakingRate] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [progress, setProgress] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Ready when you are");
  const workerRef = useRef(null);
  const audioUrlRef = useRef("");
  const pendingRequestRef = useRef(null);

  useEffect(() => {
    const worker = new Worker(new URL("./workers/tts.worker.js", import.meta.url), { type: "module" });
    workerRef.current = worker;
    worker.onmessage = (event) => {
      const data = event.data || {};
      if (data.type === "download-progress") {
        setModelLoading(true);
        setStatus("Downloading Kokoro model");
        setProgress(data.percent);
      }
      if (data.type === "ready") {
        setModelReady(true);
        setModelLoading(false);
        setProgress(100);
        setStatus("Kokoro model ready");
        if (pendingRequestRef.current) {
          worker.postMessage({ type: "generate", ...pendingRequestRef.current });
          pendingRequestRef.current = null;
        }
      }
      if (data.type === "generating") {
        setGenerating(true);
        setStatus("Creating your speech");
      }
      if (data.type === "complete") {
        const nextUrl = URL.createObjectURL(data.audioBlob);
        if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = nextUrl;
        setAudioUrl(nextUrl);
        setGenerating(false);
        setModelLoading(false);
        setStatus("Your audio is ready");
        setProgress(null);
      }
      if (data.type === "error") {
        setError(data.message || "Something went wrong while generating speech.");
        setGenerating(false);
        setModelLoading(false);
        setStatus("Generation failed");
        pendingRequestRef.current = null;
      }
    };
    worker.onerror = () => {
      setError("The speech worker could not start. Refresh the page and try again.");
      setGenerating(false);
      setModelLoading(false);
    };
    return () => {
      worker.terminate();
      workerRef.current = null;
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  const voices = language === "en-GB"
    ? [
        { name: "bf_emma", label: "Emma · Female · British" },
        { name: "bf_isabella", label: "Isabella · Female · British" },
        { name: "bm_george", label: "George · Male · British" },
        { name: "bm_fable", label: "Fable · Male · British" },
        { name: "bm_daniel", label: "Daniel · Male · British" }
      ]
    : [
        { name: "af_heart", label: "Heart · Female · American" },
        { name: "af_bella", label: "Bella · Female · American" },
        { name: "af_nicole", label: "Nicole · Female · American" },
        { name: "af_sarah", label: "Sarah · Female · American" },
        { name: "af_sky", label: "Sky · Female · American" },
        { name: "am_michael", label: "Michael · Male · American" },
        { name: "am_fenrir", label: "Fenrir · Male · American" },
        { name: "am_puck", label: "Puck · Male · American" }
      ];

  useEffect(() => {
    setVoice(language === "en-GB" ? "bf_emma" : "af_heart");
  }, [language]);

  function handleGenerate() {
    setError("");
    if (!text.trim()) return setError("Please enter some text before generating speech.");
    if (text.length > MAX_LENGTH) return setError(`Please keep your text under ${MAX_LENGTH} characters.`);
    if (!voice) return setError("Please select a voice.");
    setAudioUrl("");
    setGenerating(true);
    setStatus(modelReady ? "Creating your speech" : "Preparing the Kokoro model");
    if (modelReady) {
      workerRef.current.postMessage({ type: "generate", text: text.trim(), voice, speed: speakingRate });
    } else {
      pendingRequestRef.current = { text: text.trim(), voice, speed: speakingRate };
      setModelLoading(true);
      setProgress(null);
      workerRef.current.postMessage({ type: "load" });
    }
  }

  function handleDownload() {
    if (!audioUrl) return;
    const link = document.createElement("a");
    link.href = audioUrl;
    link.download = `voxly-kokoro-${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <main className="app-shell">
      <nav className="topbar">
        <a className="brand" href="/" aria-label="Voxly home">
          <span className="brand-mark"><AudioLines size={22} /></span>
          <span>voxly<span className="brand-dot">.</span></span>
        </a>
        <span className="topbar-note"><span className="status-dot" /> Local AI · No API key required</span>
      </nav>

      <header className="hero">
        <div className="hero-pill"><Sparkles size={13} /> AI-POWERED TEXT TO SPEECH</div>
        <h1>Give your words<br /><span>a voice.</span></h1>
        <p>Turn your text into expressive speech with Kokoro AI.<br className="desktop-break" /> Private, local, and ready to listen.</p>
        <div className="hero-tags"><span><Cpu size={13}/> Kokoro 82M</span><span><ShieldCheck size={13}/> Runs in your browser</span><span><DownloadCloud size={13}/> WAV download</span></div>
      </header>

      <div className="workspace">
        <div className="main-column">
          <TextInput text={text} setText={setText} maxLength={MAX_LENGTH} />
          <div className="generate-row">
            <div className="privacy-note"><ShieldCheck size={16} /> Your text stays on your device</div>
            <button className="generate-button" onClick={handleGenerate} disabled={generating || modelLoading}>
              {generating ? <span className="spinner" /> : <WandSparkles size={18} />}
              {modelLoading ? "Loading AI model..." : generating ? "Creating your audio..." : "Generate speech"}
            </button>
          </div>
          {(modelLoading || (progress !== null && !modelReady)) && (
            <div className="model-progress panel">
              <div className="progress-copy"><span className="spinner dark-spinner"/><div><strong>Preparing Kokoro AI</strong><p>The first download can be large. It is cached by your browser for future visits.</p></div><b>{progress === null ? "…" : `${progress}%`}</b></div>
              <div className="progress-track"><span style={{ width: `${progress ?? 8}%` }} /></div>
            </div>
          )}
          {error && <div className="error-message" role="alert"><AlertCircle size={17} /> {error}</div>}
          <AudioPlayer audioUrl={audioUrl} onDownload={handleDownload} />
        </div>

        <aside className="side-column">
          <VoiceSettings
            language={language} setLanguage={setLanguage}
            voices={voices} voice={voice} setVoice={setVoice}
            speakingRate={speakingRate} setSpeakingRate={setSpeakingRate}
          />
          <div className="model-card">
            <div className="model-card-icon"><Cpu size={18}/></div>
            <div><strong>Kokoro 82M model</strong><p>{modelReady ? "Model loaded and ready to generate." : "Loads automatically when you generate your first audio."}</p></div>
            <span className={`model-state ${modelReady ? "ready" : "idle"}`}>{modelReady ? <CheckCircle2 size={14}/> : <Info size={14}/>} {modelReady ? "Ready" : "On demand"}</span>
          </div>
          <div className="tip-card">
            <span className="tip-sparkle"><Sparkles size={17} /></span>
            <strong>For a natural voice</strong>
            <p>Use punctuation to guide pauses. Shorter paragraphs usually produce smoother narration.</p>
          </div>
          <button className="reset-button" onClick={() => { setText(DEFAULT_TEXT); setAudioUrl(""); setError(""); setSpeakingRate(1); }}><RotateCcw size={14}/> Reset studio</button>
        </aside>
      </div>

      <div className="status-strip"><span className="status-dot"/> {status} <span className="status-separator">•</span> English voices · WAV output</div>
      <footer className="footer">
        <span>© 2026 Voxly Studio</span>
        <span>Powered by Kokoro open-weight TTS <span className="footer-heart">♥</span></span>
      </footer>
    </main>
  );
}
