// server.js
// Thin proxy: hides the DeepSeek API key and forwards article text.
// Run with: node server.js  (after `npm install` and creating .env)

require("dotenv").config();
const express = require("express");
const path = require("path");
const { SYSTEM_PROMPT } = require("./prompt");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.DEEPSEEK_API_KEY;

// DeepSeek is OpenAI-compatible.
const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";
const MODEL = "deepseek-chat";

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/generate", async (req, res) => {
  try {
    const article = (req.body.article || "").trim();
    if (!article) {
      return res.status(400).json({ error: "Please paste an article first." });
    }
    if (article.length < 80) {
      return res.status(400).json({
        error: "That looks too short. Paste a bit more of the article so the titles are grounded."
      });
    }

    if (!API_KEY) {
      return res.status(500).json({
        error: "Server is missing DEEPSEEK_API_KEY. Create a .env file (see .env.example)."
      });
    }

    // Guard against very long inputs blowing the context / cost.
    const MAX_CHARS = 24000;
    const trimmed =
      article.length > MAX_CHARS ? article.slice(0, MAX_CHARS) : article;

    const payload = {
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content:
            "Here is the full article. Produce the JSON described in the system prompt.\n\n---\n\n" +
            trimmed
        }
      ],
      temperature: 1.0,
      // Ask DeepSeek to return strict JSON.
      response_format: { type: "json_object" }
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000); // 60s cap

    const dsRes = await fetch(DEEPSEEK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (!dsRes.ok) {
      const detail = await dsRes.text().catch(() => "");
      return res.status(502).json({
        error: `DeepSeek API error (${dsRes.status}). ${detail.slice(0, 300)}`
      });
    }

    const data = await dsRes.json();
    const raw = data?.choices?.[0]?.message?.content || "";

    // The model should return pure JSON; parse defensively anyway.
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      // Fallback: try to extract the first {...} block.
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          parsed = JSON.parse(match[0]);
        } catch (_) {
          /* fall through */
        }
      }
    }

    if (!parsed) {
      return res.status(502).json({
        error: "Could not parse the model's response as JSON.",
        raw
      });
    }

    return res.json(parsed);
  } catch (err) {
    const msg =
      err.name === "AbortError"
        ? "The request timed out. Try again or shorten the article."
        : `Unexpected server error: ${err.message}`;
    return res.status(500).json({ error: msg });
  }
});

app.listen(PORT, () => {
  console.log(`\n  Title Generator running:  http://localhost:${PORT}\n`);
  if (!API_KEY) {
    console.log("  ⚠  No DEEPSEEK_API_KEY found. Copy .env.example to .env and add your key.\n");
  }
});
