# PrepTalk — Voice Interview Practice Agent 🎙️

A simple voice agent web app built by **Shruti Yadav** (B.Tech ECE, IIIT Kota, 2027)
for the **Comsync Forward Deployed Engineering Intern** technical task (Option 1: voice agent).

**Who it is for:** students and freshers who freeze in interviews because they have only
ever *read* answers, never *spoken* them. PrepTalk asks interview questions out loud,
listens to your spoken answer, and gives quick feedback — so practice feels like a real
conversation, not a PDF.

## What it does
- 🎤 **Voice in** — Web Speech API `SpeechRecognition` (Chrome/Edge)
- 🔊 **Voice out** — `SpeechSynthesis` reads questions, explanations and feedback
- 🧭 **3 modes** — Interview practice, DSA talk-through, HR & behavioural
- 💬 **Built-in knowledge** — ask "Explain React hooks", "What is a REST API?", "I am nervous"
- 📝 **Feedback** — answer a question, say "feedback" for length/example/result tips
- ⌨️ **Text fallback** — full functionality by typing if voice input is unavailable
- 🔑 **No backend, no API keys** — pure HTML/CSS/JS, runs anywhere static files are served

## Run it
```bash
# any static server works, e.g.
python3 -m http.server 8000
# then open http://localhost:8000 in Chrome/Edge and allow microphone access
```
> Note: browsers only allow microphone access on `https://` pages or `localhost`.

## Configuration / prompts
All agent behaviour lives in **`config.js`** — greeting, voice language/rate, the
question banks per mode, and the knowledge-base Q&A (keyword → spoken reply).
Edit that file to add questions or topics; no build step needed.

## Files
| File | Purpose |
|---|---|
| `index.html` | Page structure and controls |
| `style.css` | Styling |
| `config.js` | Prompts, questions, knowledge base, voice settings |
| `app.js` | Speech recognition/synthesis, intent handling, feedback logic |

## Honest status / what broke & was fixed
- Speech recognition is Chrome/Edge-only (`webkitSpeechRecognition`); Firefox/Safari
  get the text fallback with a clear on-page message instead of a broken mic button.
- First version of the question cycler skipped the second question (index bug);
  fixed by tracking the next index per mode.
- Agent speech overlapping the mic caused it to hear itself; fixed by cancelling
  synthesis before recognition starts, plus a manual "Stop voice" button.
- **Not yet user-tested by another person.** Next step: Shruti to try it with a
  friend/classmate and record a short demo video.

## If I had another week
1. Real LLM backend (e.g. an API route) for open-ended follow-up questions and
   scoring answers against a rubric, instead of keyword matching.
2. Answer recording + transcript history with per-question scores over time.
3. Hindi/Hinglish voice mode (`hi-IN`) for students more comfortable starting there.
4. Company-specific question packs and a timed mock-interview mode.
5. Better voice UX: interim transcripts, barge-in (interrupt the agent), waveform UI.

## Tools used
Vanilla HTML/CSS/JavaScript, Web Speech API, GitHub (repo + Pages hosting).
AI coding assistants (ChatGPT/Claude) were used while building, with all code
reviewed and tested locally.
