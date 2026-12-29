import { Download, Headphones, AudioLines } from "lucide-react";

export default function AudioPlayer({ audioUrl, onDownload }) {
  if (!audioUrl) {
    return (
      <section className="audio-card empty-audio">
        <span className="audio-icon"><Headphones size={22} /></span>
        <div><strong>Your audio will appear here</strong><p>Generate speech to listen to it and download a WAV file.</p></div>
      </section>
    );
  }
  return (
    <section className="audio-card">
      <div className="audio-top">
        <span className="audio-icon"><AudioLines size={22} /></span>
        <div><strong>Your speech is ready</strong><p>Generated locally with Kokoro AI · WAV audio</p></div>
        <button className="download-button" onClick={onDownload}><Download size={16} /> Download WAV</button>
      </div>
      <audio controls src={audioUrl} className="audio-element">Your browser does not support audio playback.</audio>
    </section>
  );
}
