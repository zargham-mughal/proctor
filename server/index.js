// Small backend that keeps the Gemini API key secret.
// The website calls POST /api/chat; this server adds the key and talks to Gemini.
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SYSTEM_PROMPT } from './systemPrompt.js';

const API_KEY = process.env.GEMINI_API_KEY;
const PORT = process.env.API_PORT || 3001;

// Free-tier Gemini models only (Flash / Flash-Lite; Pro models are paid).
// Tried in order; if one is overloaded or unavailable, the next one is used.
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];

const MAX_MESSAGES = 12; // conversation history sent to the model
const MAX_CHARS = 1000; // per user message

if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY. Add it to the .env file.');
  process.exit(1);
}

const app = express();
app.use(express.json({ limit: '50kb' }));

async function askGemini(model, contents) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.6,
          // Minimal "thinking" keeps replies fast (~1s instead of 30s+) and cheap on quota.
          thinkingConfig: { thinkingLevel: 'minimal' },
        },
      }),
      signal: AbortSignal.timeout(20000),
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error?.message || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const text = data?.candidates?.[0]?.content?.parts
    ?.filter((p) => !p.thought)
    .map((p) => p.text || '')
    .join('')
    .trim();
  if (!text) throw new Error('Empty response');
  return text;
}

app.post('/api/chat', async (req, res) => {
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : null;
  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: 'No messages provided.' });
  }

  const contents = messages
    .slice(-MAX_MESSAGES)
    .filter((m) => typeof m?.text === 'string' && m.text.trim())
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text.slice(0, MAX_CHARS) }],
    }));

  // Gemini expects the conversation to start with a user turn.
  while (contents.length && contents[0].role !== 'user') contents.shift();
  if (!contents.length) return res.status(400).json({ error: 'No user message.' });

  for (const model of MODELS) {
    try {
      const reply = await askGemini(model, contents);
      return res.json({ reply });
    } catch (err) {
      console.warn(`[chat] ${model} failed: ${err.message}`);
    }
  }
  res.status(503).json({ error: 'The assistant is busy right now. Please try again in a moment.' });
});

// In production, also serve the built website.
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
app.use(express.static(dist));
app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));

app.listen(PORT, () => console.log(`Proctor server running on http://localhost:${PORT}`));
