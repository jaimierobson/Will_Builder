# Legacy — Will Builder

An AI-powered will builder that guides users through documenting their final wishes. Built with Next.js and Claude (Anthropic).

> **Disclaimer:** This tool does not provide legal advice. Users should have completed documents reviewed, witnessed, and notarised by a licensed estate attorney.

---

## Quick start (local)

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/will-builder.git
cd will-builder
```

### 2. Install dependencies

```bash
npm install
```

### 3. Add your API key

Copy the example env file and add your Anthropic API key:

```bash
cp .env.example .env.local
```

Then open `.env.local` and replace `your_api_key_here` with your key from [console.anthropic.com](https://console.anthropic.com).

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deploy to Vercel (free)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click **Add New Project** and import your `will-builder` repo
4. Under **Environment Variables**, add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your key from [console.anthropic.com](https://console.anthropic.com)
5. Click **Deploy**

Vercel will build and host the app automatically. Every push to `main` triggers a redeploy.

---

## Project structure

```
will-builder/
├── pages/
│   ├── _app.js          # Global styles loader
│   ├── index.js         # Main will builder UI
│   └── api/
│       └── chat.js      # Secure API route (holds your API key)
├── styles/
│   └── globals.css      # Global CSS
├── .env.example         # Template for environment variables
├── .gitignore           # Excludes .env.local and node_modules
├── next.config.js       # Next.js config
└── package.json         # Dependencies
```

---

## How it works

- The user chats with the will builder in the browser
- Each message is sent to `/api/chat` (a Next.js API route on your server)
- The API route calls Anthropic's Claude API using your secret key
- The key is never exposed to the browser
- Claude guides the user through 10 sections, then generates a formal will draft
- The user can download the draft as a `.txt` file

---

## Customisation

- **System prompt:** Edit the `SYSTEM_PROMPT` in `pages/api/chat.js` to adjust Claude's tone, sections, or output format
- **Styling:** All styles are in the `styles` object in `pages/index.js`
- **Model:** Change `claude-sonnet-4-20250514` in `pages/api/chat.js` to use a different Claude model

---

## Legal notice

This software is provided for informational purposes only. It does not constitute legal advice. Users should consult a licensed estate attorney in their jurisdiction before executing any will.
