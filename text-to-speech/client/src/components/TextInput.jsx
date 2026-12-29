import { FileText, RotateCcw } from "lucide-react";

export default function TextInput({ text, setText, maxLength }) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <section className="panel editor-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR SCRIPT</span>
          <h2>What would you like to hear?</h2>
        </div>
        <span className="icon-chip"><FileText size={18} /></span>
      </div>
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={maxLength}
        placeholder="Type or paste your text here...&#10;&#10;Your words will come to life with just one click."
        aria-label="Text to convert into speech"
      />
      <div className="editor-footer">
        <span>{text.length.toLocaleString()} / {maxLength.toLocaleString()} characters</span>
        <span>{words} {words === 1 ? "word" : "words"}</span>
        <button className="text-button" onClick={() => setText("")} disabled={!text}>
          <RotateCcw size={14} /> Clear text
        </button>
      </div>
    </section>
  );
}
