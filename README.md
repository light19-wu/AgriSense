# AgriSense

Light-green, white, and light-blue mobile-first farming companion powered by Google Gemini AI and Open-Meteo.

## Setup on Your PC

1. Place your `.env` file in this folder with:
   ```env
   VITE_GEMINI_API_KEY=your_google_gemini_api_key_here
   # Optional overrides:
   # VITE_GEMINI_MODEL=gemini-3-flash-preview
   # VITE_GEMINI_TTS_MODEL=gemini-3.8-flash-tts
   # VITE_GEMINI_TTS_VOICE=Kore
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Run locally:
   ```bash
   npm run dev
   ```

## Running on Your Phone

- **Same Wi-Fi (quick preview):**
  ```bash
  npm run dev:phone
  ```
  Open the `Network: http://192.168.x.x:5173/` URL shown in your terminal on your phone browser.
  *(Note: On plain `http://` Wi-Fi links, mobile browsers allow native camera photo upload via the photo picker, while live in-page camera & microphone recording require `https://`.)*
- **Full phone camera & microphone (HTTPS):**
  Run a quick temporary HTTPS tunnel on your PC (e.g. `npx localtunnel --port 5173` or Cloudflare Tunnel), OR deploy the app to Vercel/Netlify with `VITE_GEMINI_API_KEY` set in your hosting settings (for public deployments, proxy Gemini calls through a backend so your key stays private).
- **Install like an app:** In Chrome (Android) tap **⋮ → Add to Home screen**. In Safari (iPhone) tap **Share → Add to Home Screen**.

## What's Inside

- **Scan:** Botanical viewfinder with live camera / compressed photo upload, healthy vs. diseased vs. not-a-plant classification, curved detail view, and Listen button.
- **AI:** General Farm AI handling **crop diseases, farm advice, calculations, sales, expenses, and harvests** by **typing, speaking (English or Twi), or attaching a photo**.
- **Farmers:** Botanical live weather hero card (12 Ghana cities + GPS + 3-day forecast), **Voice Farm Advisor with Mic button**, productivity tracker, and community alerts.
- **Twi & English Voice:** Uses **Gemini 3.8 Flash TTS** (`gemini-3.8-flash-tts`, fallback `gemini-3.8-flash-lite-tts`) to speak both Twi and English naturally, with automatic browser-voice fallback for English when offline.
