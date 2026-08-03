# Headline Desk

Paste an English article → get 3 title suggestions each for **Substack, X, and Medium**,
with a one-line rationale per title and a "check before using" note for any claim that
needs verifying. Powered by the DeepSeek API.

---

## Run it (3 steps)

You need [Node.js](https://nodejs.org) 18 or newer installed (for the built-in `fetch`).

**1. Install dependencies**

Open a terminal in this folder and run:

```bash
npm install
```

**2. Add your DeepSeek API key**

Copy the example env file and paste your key into it:

```bash
cp .env.example .env
```

Then open `.env` and replace the placeholder:

```
DEEPSEEK_API_KEY=sk-your-real-key-here
```

Get a key at https://platform.deepseek.com → API keys.

**3. Start the server**

```bash
npm start
```

Open **http://localhost:3000** in your browser. Paste an article, click
**Generate titles** (or press ⌘/Ctrl + Enter).

---

## How it works

```
public/index.html   the page you see (input + results)
server.js           a thin proxy that hides your API key and calls DeepSeek
prompt.js           the headline rules — EDIT THIS to tune title quality
package.json        dependencies (express, dotenv)
.env                your API key (never committed — see .gitignore)
```

The browser never sees your API key. It talks only to your local `server.js`,
which adds the key and forwards the request to DeepSeek.

---

## Tuning the titles

Everything about *what makes a good title* lives in **`prompt.js`**.
Open it and edit the rules, the proven title shapes, or the platform
definitions. No other file needs to change. Restart the server after editing.

Ideas as you learn what works:
- Add a new platform (e.g. LinkedIn, YouTube) by adding a block to the prompt
  and a matching entry in `PLATFORM_META` inside `index.html`.
- Feed the model examples of your own best-performing titles to steer its taste.

---

## Notes / limits (MVP)

- Local use only. No login, no database, no rate limiting.
- Articles longer than ~24,000 characters are trimmed before sending (cost guard).
- If you later deploy this (Vercel, Railway, Render), set `DEEPSEEK_API_KEY`
  as an environment variable in the host instead of shipping the `.env` file.
- Model used: `deepseek-chat`. Change it in `server.js` if you want another.
