# JainCheck — Jain Ingredient Checker

A web app to check if any food product is Jain-friendly by searching the web for its ingredient list.

## How it works
1. User types a product name
2. The app calls a serverless backend (hidden from users)
3. The backend calls Claude AI with web search to find the ingredient list
4. Ingredients are checked against a full non-Jain list
5. Results are shown with each ingredient colour-coded

---

## Deploy to Vercel (free, ~5 minutes)

### Step 1 — Get your Anthropic API key
1. Go to https://console.anthropic.com
2. Sign up / log in
3. Go to **API Keys** → **Create Key**
4. Copy the key (starts with `sk-ant-...`)
5. You get $5 free credit — enough for hundreds of checks

### Step 2 — Upload this project to GitHub
1. Go to https://github.com and create a free account if you don't have one
2. Click **New repository** → name it `jain-checker` → **Create repository**
3. Upload all the files from this folder (drag & drop in the GitHub UI, or use Git)

### Step 3 — Deploy on Vercel
1. Go to https://vercel.com and sign up with your GitHub account
2. Click **Add New Project** → select your `jain-checker` repo → click **Import**
3. Vercel will auto-detect it as a Vite project
4. Before clicking Deploy, go to **Environment Variables** and add:
   - Name: `ANTHROPIC_API_KEY`
   - Value: your key from Step 1
5. Click **Deploy**
6. In ~1 minute you'll get a URL like `jain-checker.vercel.app` 🎉

### Step 4 — Share it!
Send the URL to your friends. Every check costs ~$0.01–0.02 in API credits.

---

## Add a feedback form
1. Go to https://forms.google.com → create a form with fields like:
   - Product they checked
   - Was the result accurate? (Yes / No / Unsure)
   - Comments
2. Get the form link
3. In `src/App.jsx`, replace the `href="https://forms.google.com"` with your form link

---

## Local development (optional)
```bash
npm install
# Create a .env.local file with:
# ANTHROPIC_API_KEY=sk-ant-...
npm run dev
```

## Project structure
```
jain-checker/
├── api/
│   └── check.js          ← Backend: calls Anthropic API (server only)
├── src/
│   ├── App.jsx            ← Main app layout
│   ├── data/
│   │   └── jainRules.js  ← Full non-Jain ingredient list
│   └── components/
│       ├── SearchBar.jsx  ← Search input
│       ├── ResultCard.jsx ← Results display
│       └── History.jsx    ← Recent checks
├── index.html
├── package.json
├── vite.config.js
└── vercel.json            ← Vercel deployment config
```
