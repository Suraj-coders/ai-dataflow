require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

// ── MongoDB Connection ──────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/ai-flow-app")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err.message));

// ── Schema & Model ──────────────────────────────────────────────────────────
const flowSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true },
    response: { type: String, required: true },
  },
  { timestamps: true }
);
const FlowEntry = mongoose.model("FlowEntry", flowSchema);

// ── POST /api/ask-ai ────────────────────────────────────────────────────────
app.post("/api/ask-ai", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
  if (!OPENROUTER_API_KEY) {
    return res.status(500).json({ error: "OPENROUTER_API_KEY not set in .env" });
  }

  try {
   const openRouterRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "AI Flow App",
  },
  body: JSON.stringify({
    model: "openrouter/free",
    messages: [{ role: "user", content: prompt }],
  }),
  signal: AbortSignal.timeout(30000), // 30 second timeout
});

    if (!openRouterRes.ok) {
      const errText = await openRouterRes.text();
      console.error("OpenRouter error:", errText);
      return res.status(502).json({ error: "AI API error: " + errText });
    }

    const data = await openRouterRes.json();
    const answer = data.choices?.[0]?.message?.content || "No response from AI.";
    res.json({ response: answer });
  } catch (err) {
    console.error("Error calling OpenRouter:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── POST /api/save ──────────────────────────────────────────────────────────
app.post("/api/save", async (req, res) => {
  const { prompt, response } = req.body;
  if (!prompt || !response) {
    return res.status(400).json({ error: "Both prompt and response are required." });
  }

  try {
    const entry = await FlowEntry.create({ prompt, response });
    res.status(201).json({ message: "Saved!", entry });
  } catch (err) {
    console.error("Save error:", err);
    res.status(500).json({ error: "Could not save to database." });
  }
});

// ── GET /api/history ────────────────────────────────────────────────────────
app.get("/api/history", async (req, res) => {
  try {
    const entries = await FlowEntry.find().sort({ createdAt: -1 }).limit(20);
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: "Could not fetch history." });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
