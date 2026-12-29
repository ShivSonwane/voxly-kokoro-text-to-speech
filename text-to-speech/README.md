# Voxly — AI Text-to-Speech Studio

A responsive React application that converts text into natural-sounding speech using **Kokoro-82M**. The model runs locally in the browser through `kokoro-js` and Transformers.js. No paid TTS API, API key, billing account, or autopay is required.

## Features

- Clean, responsive text-to-speech studio UI
- Text input with character and word count
- English (American and British) voice selection
- Multiple Kokoro female and male voices
- Adjustable speaking speed
- Generate speech using Kokoro-82M in a dedicated Web Worker
- Model download progress and generation/loading states
- Audio playback with browser controls
- Download generated speech as WAV
- Input validation and friendly error messages
- Text is processed locally in the browser; speech is not sent to the Express server
- Optional Express support API with health and voice-list endpoints

## Technology stack

- Frontend: React 18, Vite, JavaScript, CSS, Lucide React
- TTS engine: Kokoro-82M via `kokoro-js` and Transformers.js
- Model execution: WebAssembly in a browser Web Worker
- Optional backend: Node.js and Express

## Requirements

- Node.js 20 or newer recommended
- npm
- A modern desktop browser (latest Chrome or Edge recommended)
- Internet connection for the first model/runtime download

The first model download can be large (over 100 MB depending on runtime assets). Browser caching usually avoids downloading it again on later visits. Generation uses your computer's CPU through WebAssembly.

## Run the project

### 1. Start the React frontend

```bash
cd client
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

### 2. Optional: start the Express support API

Open a second terminal:

```bash
cd server
npm install
npm run dev
```

The optional API runs at `http://localhost:5000`:

- `GET /api/health` — service status
- `GET /api/voices` — all curated voices
- `GET /api/voices?language=en-US` — American English voices
- `GET /api/voices?language=en-GB` — British English voices

**Architecture note:** Kokoro inference runs in the browser worker to keep speech generation free and local. The Express server is retained as a small supporting REST API, but it does not receive the user's text or generate audio. This is an intentional change from a cloud-provider architecture.

## How speech generation works

1. The user enters text and selects an English accent and voice.
2. React validates the text (maximum 3,000 characters).
3. A dedicated Web Worker loads `onnx-community/Kokoro-82M-v1.0-ONNX` through `kokoro-js`.
4. The worker generates speech using the selected voice and speed.
5. The generated audio is returned as a WAV Blob.
6. The React audio player plays the Blob URL and the user can download it.

## Important limitations

- This project currently exposes English (American and British) voices only. The language selector reflects those supported voice groups; it does not translate text.
- The built-in export is WAV. MP3 encoding is not included in this version.
- The first model download requires internet access. After assets are cached, browser storage policies determine how long they remain cached.
- Performance depends on the user's device. A desktop/laptop is recommended; long passages may take time.
- Do not close or refresh the tab while a generation is running.

## Project structure

```text
text-to-speech/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AudioPlayer.jsx
│   │   │   ├── TextInput.jsx
│   │   │   └── VoiceSettings.jsx
│   │   ├── workers/
│   │   │   └── tts.worker.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/
    ├── server.js
    └── package.json
```

## Testing checklist

- [ ] Try generating with the default sample text.
- [ ] Try an empty text field (validation should appear).
- [ ] Try text longer than 3,000 characters (the editor prevents it).
- [ ] Switch between American and British English.
- [ ] Try at least two different voices.
- [ ] Adjust speaking speed.
- [ ] Play, pause, seek, and change volume in the audio player.
- [ ] Download the WAV file and open it in a media player.
- [ ] Check the browser console if model assets fail to load.
- [ ] Optional: open `http://localhost:5000/api/health` after starting the Express API.

## Credits and licensing

Kokoro-82M and `kokoro-js` are open-weight/open-source components. Review the model and package licenses and attribution requirements before redistribution or commercial deployment. Model assets are downloaded from Hugging Face on first use.
