## HR Interview & Transcription App

This web app (UI) enables you to upload interview recordings, and after viewing a transcript, you can see some basic AI analytics (summary, sentiment, keywords, Q&A).
The backend is a  FastAPI server / application that downloads files locally and returns a sample transcript/analysis as demo.

### Features (from the brief)
-  Add audio/video and validation and interviewer information
status in dashboard list, search/filter
- Transcript viewer (scroll, click-to-seek, search highlight)
Text analysis (analysis of summaries, positive/negative sentiments, key words, questions and answers) +green Indicator +chart
- Basic segment tags
- Export (JSON + CSV)
responsive UI, toasts, keyboard shortcuts, error boundary, theme toggle

### Tech
- Next.js 15, react 19, typescript (strict)
-Tailwind/shadcn/ui
-Use of tanstack query (server state), zustand (ui state)
- Vitest + testing-library (unit), playwright (e2e)

### run locally (linux/macOS)
```bash
# install
make setup
# backend (http://localhost:8000)
make server
# frontend (http://localhost:3000)
make client
```

### run locally (windows, powershell)
```powershell
# backend /server
cd server
python -m venv .venv
 .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# frontend /client (new terminal)
cd client
pnpm install
echo NEXT_PUBLIC_API_BASE_URL=http://localhost:8000 > .env.local 
pnpm dev
```

### tests
```bash
cd client
pnpm test       # unit
pnpm exec playwright install
pnpm e2e        # e2e
```

### Notes
- Server exposes uploads at /media so the player can stream them
- Uploads are playable: each uploaded interview includes an `audio_url` pointing to the file under `/media`
- Export downloads a JSON + two CSVs (keywords, Q&A)
- metadata is validated on the client; the stub doesn’t persist it yet

### Decisions
- State management: tanstack query to manage server state (lists/details), zustand to manage light weight ui state (player time, selection, tags). This keeps state-fetch and state that is not stored clean and straightforward.
- Filename handling: fastapi serves uploads at /media so the <audio> was able to stream files directly; client constructs absolute URLs out of the api base url.


### Known limitations
- The metadata is never persisted on the stub.It is validated only on the client.
- Text-tagging is segment based (not text-range). segment-based tagging can be extended to precise-character ranges.
- Real upload progress is simulated on client.

### What i achieved in 5 hours
- E2E flow: upload → stub → processing → dashboard refresh → detail with transcript/analysis.
- Focused, accessible ui with keyboard shortcuts and responsive layout.
- Type safe api client + mapping helpers, basic tests.
