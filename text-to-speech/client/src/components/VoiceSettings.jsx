import { Globe2, Mic2, SlidersHorizontal } from "lucide-react";

export default function VoiceSettings({ language, setLanguage, voices, voice, setVoice, speakingRate, setSpeakingRate }) {
  return (
    <section className="panel settings-panel">
      <div className="section-heading">
        <div><span className="eyebrow">MAKE IT YOURS</span><h2>Voice settings</h2></div>
        <span className="icon-chip"><SlidersHorizontal size={18} /></span>
      </div>
      <label className="field-label"><Globe2 size={15} /> Language & accent</label>
      <select value={language} onChange={(e) => setLanguage(e.target.value)}>
        <option value="en-US">English · American</option>
        <option value="en-GB">English · British</option>
      </select>
      <label className="field-label voice-label"><Mic2 size={15} /> AI voice</label>
      <select value={voice} onChange={(e) => setVoice(e.target.value)}>
        {voices.map((item) => <option key={item.name} value={item.name}>{item.label}</option>)}
      </select>
      <div className="range-heading"><label className="field-label"><SlidersHorizontal size={14}/> Speaking speed</label><strong>{speakingRate.toFixed(2)}×</strong></div>
      <input className="range" type="range" min="0.7" max="1.2" step="0.05" value={speakingRate} onChange={(e) => setSpeakingRate(Number(e.target.value))} />
      <div className="range-ends"><span>Slower</span><span>Faster</span></div>
      <p className="hint">Choose a voice and adjust how quickly it speaks. Kokoro currently provides English voices in this project.</p>
    </section>
  );
}
