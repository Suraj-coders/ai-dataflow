# ◈ AI Flow App

A full-stack MERN application that visualizes AI prompts and responses as an interactive React Flow graph.

```
[Input Node] ──────────── [Result Node]
  (type prompt)    edge    (shows AI answer)
```

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React + Vite + React Flow         |
| Backend   | Node.js + Express                 |
| Database  | MongoDB + Mongoose                |
| AI        | OpenRouter API (free models)      |

---

## Project Structure

```
ai-flow-app/
├── backend/
│   ├── server.js          # Express API + MongoDB + OpenRouter
│   ├── package.json
│   └── .env.example       # Copy to .env and fill in your keys
│
└── frontend/
    ├── vite.config.js     # Vite proxy config → forwards /api to backend
    ├── package.json
    └── src/
        ├── index.js        # React entry point
        ├── index.css       # Global styles + CSS variables
        ├── App.jsx         # Main app: React Flow canvas + controls
        ├── InputNode.jsx   # Custom node: textarea for prompt
        └── ResultNode.jsx  # Custom node: AI response display
```

---

## Prerequisites

- Node.js v18+
- npm v9+
- MongoDB running locally **or** a MongoDB Atlas URI
- Free OpenRouter account → https://openrouter.ai

---

## Setup & Installation

### Step 1 — Backend

```bash
cd ai-flow-app/backend
npm install
cp .env.example .env
```

Edit `.env` and fill in your values:

```env
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxx
MONGODB_URI=mongodb://localhost:27017/ai-flow-app
PORT=5000
```

Start the server:

```bash
node server.js
```

You should see:
```
✅ MongoDB connected
🚀 Server running on http://localhost:5000
```

---

### Step 2 — Frontend

```bash
cd ai-flow-app/frontend
npm install react react-dom react-scripts @xyflow/react
```

Create `vite.config.js` in the frontend folder (required for API proxy):

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:5000'
    }
  }
})
```

Start the frontend:

```bash
npm run dev
```

Opens at **http://localhost:5173**

---

## Getting Your OpenRouter API Key

1. Go to https://openrouter.ai and sign up (free)
2. Navigate to **Keys** in the sidebar
3. Click **Create Key**, give it a name
4. Copy the key — it starts with `sk-or-v1-...`
5. Paste it into `backend/.env`

---

## Free AI Models

The app uses `openrouter/free` by default (auto-selects a working free model).

To use a specific free model, change the model in `backend/server.js`:

```js
model: "meta-llama/llama-3.1-8b-instruct:free"
model: "deepseek/deepseek-r1:free"
model: "qwen/qwen2.5-7b-instruct:free"
```

Browse all free models at: https://openrouter.ai/models?q=free

---

## API Endpoints

| Method | Route           | Description                          |
|--------|-----------------|--------------------------------------|
| POST   | /api/ask-ai     | Send prompt → get AI response        |
| POST   | /api/save       | Save prompt + response to MongoDB    |
| GET    | /api/history    | Fetch last 20 saved entries          |

### POST /api/ask-ai

Request:
```json
{ "prompt": "What is the capital of France?" }
```

Response:
```json
{ "response": "The capital of France is Paris." }
```

### POST /api/save

Request:
```json
{
  "prompt": "What is the capital of France?",
  "response": "The capital of France is Paris."
}
```

Response:
```json
{
  "message": "Saved!",
  "entry": { "_id": "...", "prompt": "...", "response": "...", "createdAt": "..." }
}
```

---

## MongoDB Schema

```js
{
  prompt:    String,   // required
  response:  String,   // required
  createdAt: Date,     // auto-generated
  updatedAt: Date,     // auto-generated
}
```

---

## Usage

1. **Type** a question in the **INPUT** node (left box)
2. Click **▶ Run Flow** — the edge animates while the AI thinks
3. The **OUTPUT** node (right box) fills with the AI's answer
4. Click **⊞ Save to DB** to persist to MongoDB

---

## Troubleshooting

| Error | Fix |
|---|---|
| `404 /api/ask-ai` | Backend not running — run `node server.js` |
| `502 Bad Gateway` | Check backend terminal for OpenRouter error |
| `No auth credentials` | API key missing in `backend/.env` |
| `model not found` | Change model to `openrouter/free` in `server.js` |
| Proxy not working | Make sure `vite.config.js` exists with proxy config |

---

## Running Both Servers

Open **two terminals**:

```bash
# Terminal 1 — Backend
cd ai-flow-app/backend
node server.js

# Terminal 2 — Frontend
cd ai-flow-app/frontend
npm run dev
```