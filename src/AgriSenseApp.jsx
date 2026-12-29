import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';

// ==========================================
// CONSTANTS, STORAGE & LOCALIZATION
// ==========================================

const STORAGE_KEY = 'agrisense_state_v3';
const WEATHER_CACHE_KEY = 'agrisense_weather_cache_v1';

const GHANA_CITIES = {
  Accra: { lat: 5.6, lon: -0.19 },
  Kumasi: { lat: 6.69, lon: -1.62 },
  Tamale: { lat: 9.4, lon: -0.84 },
  Kasoa: { lat: 5.53, lon: -0.42 },
  'Cape Coast': { lat: 5.11, lon: -1.25 },
  Takoradi: { lat: 4.9, lon: -1.76 },
  Techiman: { lat: 7.58, lon: -1.94 },
  Sunyani: { lat: 7.34, lon: -2.33 },
  Ho: { lat: 6.6, lon: 0.47 },
  Koforidua: { lat: 6.09, lon: -0.26 },
  Wa: { lat: 10.06, lon: -2.51 },
  Bolgatanga: { lat: 10.79, lon: -0.85 },
};

const CROP_OPTIONS = ['Maize', 'Tomato', 'Cashew', 'Cassava', 'Cocoa', 'Plantain', 'Yam', 'Rice', 'Pepper', 'Other'];

const UI_COPY = {
  en: {
    subtitle: 'Smart Farm Companion',
    tabs: { scan: 'Scan', ai: 'AI', farmers: 'Farmers', history: 'History', settings: 'Settings' },
    scanTitle: 'Crop Scanner',
    scanSub: 'Scan or upload a leaf photo to check plant health.',
    frameHint: 'Align plant leaf inside the frame',
    openCamera: 'Open Camera',
    closeCamera: 'Close Camera',
    uploadPhoto: 'Upload Photo',
    scanAgain: 'Scan Again',
    clear: 'Clear',
    analyzing: 'Checking plant health...',
    statusHealthy: 'Healthy',
    statusIssue: 'Issue Found',
    statusNotPlant: 'Not a Plant',
    confidence: 'Confidence',
    crop: 'Crop',
    time: 'Time',
    actions: 'Recommended Steps',
    listen: 'Listen',
    loadingVoice: 'Preparing voice...',
    stopVoice: 'Stop',
    aiTitle: 'Farm AI',
    aiSub: 'Ask about crop diseases, farm advice, or calculations.',
    aiCats: { all: 'All', disease: 'Disease', advice: 'Advice', calc: 'Calc', records: 'Records' },
    aiPlaceholder: 'Ask, diagnose, or calculate...',
    aiEmpty: 'Ask anything about your crops, diseases, soil, spraying, weather, or farm calculations by typing, speaking, or attaching a photo.',
    aiThinking: 'Thinking...',
    recStart: 'Tap mic to speak in English or Twi',
    recActive: 'Listening... tap mic again to send',
    askShort: 'Send',
    farmersTitle: 'Farmers',
    farmersSub: 'Live weather, voice advisor & farm tracker.',
    humidity: 'Humidity',
    wind: 'Wind',
    rain: 'Rain',
    gps: 'GPS',
    nextDays: 'Next 3 Days',
    voiceAdvisor: 'Voice Farm Advisor',
    voiceAdvisorSub: 'Tap the mic to speak, or type your question.',
    askPlaceholder: 'Ask about planting, pests, or spraying...',
    askBtn: 'Ask',
    productivity: 'Productivity',
    logHarvest: '+ Harvest',
    logExpense: '+ Expense',
    yieldGoal: 'Yield Goal',
    sales: 'Sales',
    expenses: 'Expenses',
    profit: 'Net Profit',
    alerts: 'Community Alerts',
    reportAlert: 'Report',
    noAlerts: 'No outbreak alerts reported yet.',
    historyTitle: 'History',
    historySub: 'Stored locally on your device.',
    syncBtn: 'Sync Status',
    totalScans: 'Scans',
    todaySales: 'Today Sales',
    debtsOwed: 'Debts Owed',
    savedRecords: 'Saved Activity',
    noRecords: 'No saved records yet.',
    settingsTitle: 'Settings',
    settingsSub: 'Profile, language, voice & sync preferences.',
    profileTitle: 'Farmer Profile',
    edit: 'Edit',
    save: 'Save',
    noProfile: 'Add your name, location, farm size, and crops.',
    langVoice: 'Language & Voice',
    primaryLang: 'Language',
    naturalVoice: 'Gemini Natural Voice (Twi & English)',
    autoRead: 'Auto Read Aloud',
    speechSpeed: 'Speech Speed',
    farmSync: 'Farm & Sync',
    goalLabel: 'Season Yield Goal (bags)',
    defaultCity: 'Weather City',
    offlineMode: 'Offline Mode',
    clearData: 'Clear Local Data',
    markPaid: 'Mark Paid',
    remove: 'Remove',
    undo: 'Undo',
  },
  tw: {
    subtitle: 'Kuadwuma Boafoɔ',
    tabs: { scan: 'Hwɛ', ai: 'AI', farmers: 'Akuafo', history: 'Abakɔsɛm', settings: 'Nhyehyɛe' },
    scanTitle: 'Afifideɛ Hwɛfoɔ',
    scanSub: 'Twa anaa fa ahaban mfonini ma AI nhwɛ ne tebea.',
    frameHint: 'Fa ahaban no hyɛ khungu no mu',
    openCamera: 'Bue Kamera',
    closeCamera: 'To Kamera Mu',
    uploadPhoto: 'Fa Mfonini Bra',
    scanAgain: 'Hwɛ Bio',
    clear: 'Pepa',
    analyzing: 'Ɛrehwɛ afifideɛ no...',
    statusHealthy: 'Ɛyɛ Yie',
    statusIssue: 'Yareɛ / Haw',
    statusNotPlant: 'Ɛnyɛ Afifideɛ',
    confidence: 'Gye Di',
    crop: 'Afifideɛ',
    time: 'Bere',
    actions: 'Nea Ɛsɛ Sɛ Woyɛ',
    listen: 'Tie',
    loadingVoice: 'Ɛresiesie nne...',
    stopVoice: 'Gyae',
    aiTitle: 'Afuo AI',
    aiSub: 'Bisa nyarewa, afuo afotuo, anaa nkontaa biara.',
    aiCats: { all: 'Nyinaa', disease: 'Yareɛ', advice: 'Afotuo', calc: 'Nkontaa', records: 'Kyerɛwtohɔ' },
    aiPlaceholder: 'Bisa asɛm anaa bu nkontaa...',
    aiEmpty: 'Bisa biribiara fa wo afifideɛ, nyarewa, dɔteɛ, nnubɔne pete, ewim tebea, anaa nkontaa ho. Twerɛ, kasa, anaa fa mfonini ka ho.',
    aiThinking: 'Ɛredwene ho...',
    recStart: 'Mia mic na kasa wɔ Twi anaa Borɔfo mu',
    recActive: 'Ɛretie... mia mic bio na fa kɔ',
    askShort: 'Mena',
    farmersTitle: 'Akuafo',
    farmersSub: 'Ewim tebea, nne boafoɔ & afuo mfaso.',
    humidity: 'Ewim Nsuo',
    wind: 'Mframa',
    rain: 'Osuo',
    gps: 'GPS',
    nextDays: 'Nna 3 A Ɛreba',
    voiceAdvisor: 'Nne Afuo Boafoɔ',
    voiceAdvisorSub: 'Mia mic no na kasa, anaa twerɛ wo asɛmmisa.',
    askPlaceholder: 'Bisa dua, nkoekoemmoa anaa nnubɔne ho...',
    askBtn: 'Bisa',
    productivity: 'Afuo Mfaso',
    logHarvest: '+ Otwabere',
    logExpense: '+ Ka',
    yieldGoal: 'Botaeɛ (Nkotokuo)',
    sales: 'Tɔn Sika',
    expenses: 'Ka',
    profit: 'Mfaso',
    alerts: 'Amanneɛbɔ',
    reportAlert: 'Bɔ Amanneɛ',
    noAlerts: 'Yareɛ amanneɛbɔ biara nni hɔ.',
    historyTitle: 'Abakɔsɛm',
    historySub: 'Wɔakora no wɔ wo fon so.',
    syncBtn: 'Hwɛ Sync',
    totalScans: 'Mfonini',
    todaySales: 'Ɛnnɛ Tɔn',
    debtsOwed: 'Ɛka',
    savedRecords: 'Kyerɛwtohɔ',
    noRecords: 'Kyerɛwtohɔ biara nni hɔ.',
    settingsTitle: 'Nhyehyɛe',
    settingsSub: 'Wo din, kasa, nne ne sync nhyehyɛe.',
    profileTitle: 'Okuafo Din',
    edit: 'Sesa',
    save: 'Kora',
    noProfile: 'Fa wo din, beaeɛ, afuo kɛseɛ ne nnɔbaeɛ hyɛ ha.',
    langVoice: 'Kasa & Nne',
    primaryLang: 'Kasa',
    naturalVoice: 'Gemini Nne Pa (Twi & Borɔfo)',
    autoRead: 'Kan Automatik',
    speechSpeed: 'Nne Ahoɔden',
    farmSync: 'Afuo & Sync',
    goalLabel: 'Botaeɛ (Nkotokuo)',
    defaultCity: 'Ewim Kuropɔn',
    offlineMode: 'Offline Mode',
    clearData: 'Pepa Kyerɛwtohɔ',
    markPaid: 'Watua',
    remove: 'Yi',
    undo: 'San',
  },
};

// ==========================================
// HELPERS
// ==========================================

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function formatGHS(value) {
  const num = Number(value) || 0;
  return `GHS ${num.toLocaleString('en-GH', { maximumFractionDigits: 2 })}`;
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function describeWeatherCode(code, lang = 'en') {
  const isTwi = lang === 'tw';
  if (code === 0) return { label: isTwi ? 'Ewia bɔ' : 'Clear Sky', icon: '☀️' };
  if (code <= 3) return { label: isTwi ? 'Mununkum' : 'Partly Cloudy', icon: '⛅' };
  if (code <= 48) return { label: isTwi ? 'Kusukuu' : 'Misty / Foggy', icon: '🌫️' };
  if (code <= 67) return { label: isTwi ? 'Osuo retɔ' : 'Light Rain', icon: '🌧️' };
  if (code <= 82) return { label: isTwi ? 'Osuo kɛseɛ' : 'Rain Showers', icon: '🌦️' };
  return { label: isTwi ? 'Ahum & Osuo' : 'Thunderstorm', icon: '⛈️' };
}

function formatDayShort(dateStr) {
  const d = new Date(`${dateStr}T12:00:00Z`);
  return d.toLocaleDateString('en-GH', { weekday: 'short', timeZone: 'Africa/Accra' });
}

function parseJsonSafely(rawText) {
  if (!rawText || typeof rawText !== 'string') throw new Error('Empty AI response');
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Invalid JSON returned by AI');
  }
}

async function compressImageFile(file, maxDim = 1280, quality = 0.82) {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file.');
  }
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result);
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  return await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = maxDim / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Unsupported image format. Try JPG or PNG.'));
    img.src = dataUrl;
  });
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        resolve(result.split(',')[1] || '');
      } else {
        reject(new Error('Could not encode audio.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording.'));
    reader.readAsDataURL(blob);
  });
}

// Convert base64 audio (WAV or raw L16 PCM) into a playable Blob URL
function base64AudioToBlob(base64Data, mimeType = 'audio/wav') {
  const binary = atob(base64Data);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);

  const lower = String(mimeType || '').toLowerCase();
  if (lower.includes('wav')) {
    return new Blob([bytes], { type: 'audio/wav' });
  }
  if (lower.includes('l16') || lower.includes('pcm')) {
    const rateMatch = lower.match(/rate=(\d+)/);
    const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
    const header = new ArrayBuffer(44);
    const view = new DataView(header);
    const writeStr = (offset, s) => {
      for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + bytes.byteLength, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, bytes.byteLength, true);
    return new Blob([header, bytes], { type: 'audio/wav' });
  }
  return new Blob([bytes], { type: mimeType || 'audio/wav' });
}

// ==========================================
// GEMINI AI & TTS HELPERS (.env)
// ==========================================

const GEMINI_API_KEY = (import.meta.env?.VITE_GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = (import.meta.env?.VITE_GEMINI_MODEL || 'gemini-3-flash-preview').trim();
const GEMINI_TTS_MODEL = (import.meta.env?.VITE_GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts').trim();
const GEMINI_TTS_VOICE = (import.meta.env?.VITE_GEMINI_TTS_VOICE || 'Kore').trim();
const HAS_API_KEY = Boolean(GEMINI_API_KEY && GEMINI_API_KEY !== 'your_google_gemini_api_key_here');

class GeminiError extends Error {
  constructor(message, { retryable = false, status = null, code = null } = {}) {
    super(message);
    this.name = 'GeminiError';
    this.retryable = retryable;
    this.status = status;
    this.code = code;
  }
}

async function callGemini(payload, { model = GEMINI_MODEL, maxRetries = 2 } = {}) {
  if (!HAS_API_KEY) {
    throw new GeminiError(
      'Missing VITE_GEMINI_API_KEY in .env. Add your key and restart Vite.',
      { retryable: false, code: 'MISSING_API_KEY' }
    );
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let apiMsg = '';
        try {
          const errJson = await res.json();
          apiMsg = errJson?.error?.message || '';
        } catch {
          // ignore
        }
        if (res.status === 400) {
          throw new GeminiError(apiMsg || 'Invalid request sent to Gemini AI.', { status: 400 });
        }
        if (res.status === 401 || res.status === 403) {
          throw new GeminiError('Invalid or unauthorized Gemini API key in .env.', { status: res.status });
        }
        if (res.status === 404) {
          throw new GeminiError(`Model "${model}" unavailable.`, { status: 404 });
        }
        if (res.status === 429) {
          throw new GeminiError('Rate limit reached. Please wait a moment.', { retryable: true, status: 429 });
        }
        if (res.status >= 500) {
          throw new GeminiError(`Gemini server error (HTTP ${res.status}).`, { retryable: true, status: res.status });
        }
        throw new GeminiError(apiMsg || `Gemini error (HTTP ${res.status}).`, { status: res.status });
      }
      return await res.json();
    } catch (err) {
      const isRetryable = err instanceof GeminiError ? err.retryable : true;
      if (!isRetryable || attempt === maxRetries) {
        throw err instanceof GeminiError
          ? err
          : new GeminiError('Network error reaching Gemini AI. Check your connection.');
      }
      await new Promise((r) => setTimeout(r, 900 * Math.pow(2, attempt)));
    }
  }
}

async function synthesizeGeminiSpeech(text, lang) {
  const cleanText = String(text || '').trim();
  if (!cleanText) throw new Error('Nothing to speak.');

  const style =
    lang === 'tw'
      ? 'Speak clearly and warmly in natural Ghanaian Akan Twi pronunciation, at a calm, helpful pace.'
      : 'Speak clearly and warmly like a helpful Ghanaian farming advisor, at a calm pace.';

  const modelsToTry = [GEMINI_TTS_MODEL];
  if (GEMINI_TTS_MODEL !== 'gemini-3.8-flash-lite-tts') {
    modelsToTry.push('gemini-3.8-flash-lite-tts');
  }

  let lastErr = null;
  for (const model of modelsToTry) {
    try {
      const data = await callGemini(
        {
          contents: [
            {
              role: 'user',
              parts: [{ text: cleanText, speechMetadata: { style } }],
            },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: GEMINI_TTS_VOICE },
              },
            },
          },
        },
        { model, maxRetries: 1 }
      );

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p) => p?.inlineData?.data);
      if (!audioPart) throw new Error('No audio returned by Gemini TTS.');
      return base64AudioToBlob(audioPart.inlineData.data, audioPart.inlineData.mimeType || 'audio/wav');
    } catch (err) {
      lastErr = err;
      if (err instanceof GeminiError && (err.code === 'MISSING_API_KEY' || err.status === 401 || err.status === 403)) {
        throw err;
      }
    }
  }
  throw lastErr || new Error('Gemini TTS unavailable.');
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function AgriSenseApp() {
  const saved = useMemo(() => loadJSON(STORAGE_KEY, {}), []);

  // Navigation & Language
  const [activeTab, setActiveTab] = useState('scan');
  const [lang, setLang] = useState(saved.lang === 'tw' ? 'tw' : 'en');
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef(null);

  // ---- TAB 1: SCANNER ----
  const [isScanning, setIsScanning] = useState(false);
  const [currentDiagnosis, setCurrentDiagnosis] = useState(null);
  const [scanError, setScanError] = useState('');
  const [capturedImage, setCapturedImage] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // ---- SPEECH ENGINE (Gemini Natural TTS for Twi & English + Browser Fallback) ----
  const [speakingKey, setSpeakingKey] = useState(null);
  const [loadingVoiceKey, setLoadingVoiceKey] = useState(null);
  const [useNaturalVoice, setUseNaturalVoice] = useState(
    saved.useNaturalVoice !== undefined ? Boolean(saved.useNaturalVoice) : true
  );
  const audioElRef = useRef(null);
  const audioCacheRef = useRef(new Map());

  // ---- TAB 2: GENERAL FARM AI (Disease + Advice + Calc + Records) ----
  const [aiCategory, setAiCategory] = useState('all');
  const [aiInput, setAiInput] = useState('');
  const [aiAttachment, setAiAttachment] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [activeRecTarget, setActiveRecTarget] = useState(null); // 'ai' | 'farmers' | null
  const [recSeconds, setRecSeconds] = useState(0);
  const [aiLogs, setAiLogs] = useState(() => (Array.isArray(saved.aiLogs) ? saved.aiLogs : []));
  const aiPhotoRef = useRef(null);

  // Shared Mic Recorder Refs
  const mediaRecorderRef = useRef(null);
  const micStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recTimerRef = useRef(null);
  const recTargetRef = useRef(null);

  // ---- HISTORY ----
  const [scanHistory, setScanHistory] = useState(() =>
    Array.isArray(saved.scanHistory) ? saved.scanHistory : []
  );

  // ---- SETTINGS ----
  const [profile, setProfile] = useState(
    saved.profile || { name: '', location: '', farmSize: '', crops: '' }
  );
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [autoReadAloud, setAutoReadAloud] = useState(Boolean(saved.autoReadAloud));
  const [speechSpeed, setSpeechSpeed] = useState(saved.speechSpeed || '1.0x');
  const [offlineDataMode, setOfflineDataMode] = useState(Boolean(saved.offlineDataMode));
  const [harvestGoal, setHarvestGoal] = useState(
    Number(saved.harvestGoal) > 0 ? Number(saved.harvestGoal) : 25
  );
  const [showClearModal, setShowClearModal] = useState(false);

  // ---- TAB 3: FARMERS (Weather + Voice Advisor + Productivity + Alerts) ----
  const [weatherCity, setWeatherCity] = useState(
    saved.weatherCity && (GHANA_CITIES[saved.weatherCity] || saved.weatherCoords)
      ? saved.weatherCity
      : 'Accra'
  );
  const [weatherCoords, setWeatherCoords] = useState(saved.weatherCoords || null);
  const [weatherData, setWeatherData] = useState(null);
  const [weatherForecast, setWeatherForecast] = useState([]);
  const [weatherSource, setWeatherSource] = useState('loading'); // 'live' | 'cached' | 'offline' | 'loading'
  const [isWeatherLoading, setIsWeatherLoading] = useState(false);
  const [weatherUpdatedAt, setWeatherUpdatedAt] = useState(null);

  const [hubQuestion, setHubQuestion] = useState('');
  const [isHubLoading, setIsHubLoading] = useState(false);
  const [hubReply, setHubReply] = useState(null); // { question, answer, time }
  const [outbreaks, setOutbreaks] = useState(() =>
    Array.isArray(saved.outbreaks) ? saved.outbreaks : []
  );

  // Modals (clean empty values — no fake demo data)
  const [showHarvestModal, setShowHarvestModal] = useState(false);
  const [harvestCrop, setHarvestCrop] = useState('Maize');
  const [harvestQty, setHarvestQty] = useState('');
  const [harvestPrice, setHarvestPrice] = useState('');

  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseItem, setExpenseItem] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Fertilizer / Inputs');
  const [expenseAmount, setExpenseAmount] = useState('');

  const [showOutbreakModal, setShowOutbreakModal] = useState(false);
  const [outbreakCrop, setOutbreakCrop] = useState('');
  const [outbreakDisease, setOutbreakDisease] = useState('');
  const [outbreakLocation, setOutbreakLocation] = useState('');

  const copy = UI_COPY[lang];
  const langLabel = lang === 'en' ? 'English' : 'Twi';

  // Persist state in localStorage
  useEffect(() => {
    saveJSON(STORAGE_KEY, {
      lang,
      profile,
      autoReadAloud,
      useNaturalVoice,
      speechSpeed,
      offlineDataMode,
      weatherCity,
      weatherCoords,
      harvestGoal,
      scanHistory,
      aiLogs,
      outbreaks,
    });
  }, [
    lang,
    profile,
    autoReadAloud,
    useNaturalVoice,
    speechSpeed,
    offlineDataMode,
    weatherCity,
    weatherCoords,
    harvestGoal,
    scanHistory,
    aiLogs,
    outbreaks,
  ]);

  const showToast = useCallback((msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg('');
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // ---- REAL VOICE OUTPUT (Gemini 3.8 Flash TTS for Twi & English, with browser fallback) ----
  const stopSpeaking = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      audioElRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingKey(null);
    setLoadingVoiceKey(null);
  }, []);

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    };
  }, []);

  const speakWithBrowserFallback = useCallback(
    (text, key) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        showToast('Audio playback is not supported in this browser.');
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = parseFloat(speechSpeed) || 1.0;
      utterance.lang = lang === 'tw' ? 'ak-GH' : 'en-GH';
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.toLowerCase().startsWith(lang === 'tw' ? 'ak' : 'en-gh')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (preferred) utterance.voice = preferred;
      utterance.onend = () => setSpeakingKey(null);
      utterance.onerror = () => setSpeakingKey(null);
      setSpeakingKey(key);
      window.speechSynthesis.speak(utterance);
      if (lang === 'tw' && !voices.some((v) => v.lang.toLowerCase().startsWith('ak'))) {
        showToast('Your device lacks a Twi voice. Enable Gemini Natural Voice online.');
      }
    },
    [lang, speechSpeed, showToast]
  );

  const speakText = useCallback(
    async (text, key) => {
      const clean = String(text || '').trim();
      if (!clean) return;
      if (speakingKey === key || loadingVoiceKey === key) {
        stopSpeaking();
        return;
      }
      stopSpeaking();

      const shouldUseGeminiTts = useNaturalVoice && !offlineDataMode && HAS_API_KEY;
      if (shouldUseGeminiTts) {
        const cacheId = `${lang}::${clean}`;
        try {
          let objectUrl = audioCacheRef.current.get(cacheId);
          if (!objectUrl) {
            setLoadingVoiceKey(key);
            const wavBlob = await synthesizeGeminiSpeech(clean, lang);
            objectUrl = URL.createObjectURL(wavBlob);
            audioCacheRef.current.set(cacheId, objectUrl);
            // Bound memory cache
            if (audioCacheRef.current.size > 20) {
              const firstKey = audioCacheRef.current.keys().next().value;
              const oldUrl = audioCacheRef.current.get(firstKey);
              if (oldUrl) URL.revokeObjectURL(oldUrl);
              audioCacheRef.current.delete(firstKey);
            }
          }
          const audio = new Audio(objectUrl);
          audio.playbackRate = parseFloat(speechSpeed) || 1.0;
          audioElRef.current = audio;
          setLoadingVoiceKey(null);
          setSpeakingKey(key);
          audio.onended = () => {
            if (audioElRef.current === audio) audioElRef.current = null;
            setSpeakingKey(null);
          };
          audio.onerror = () => {
            if (audioElRef.current === audio) audioElRef.current = null;
            setSpeakingKey(null);
            showToast('Could not play generated audio.');
          };
          await audio.play();
          return;
        } catch (err) {
          setLoadingVoiceKey(null);
          if (lang === 'tw') {
            showToast(err.message ? `Twi voice error: ${err.message}` : 'Could not generate Twi voice.');
            return;
          }
          // For English, fall back gracefully to device speech synthesis
          speakWithBrowserFallback(clean, key);
          return;
        }
      }

      if (lang === 'tw') {
        showToast(
          offlineDataMode
            ? 'Turn off Offline Mode to hear natural Twi voice.'
            : !HAS_API_KEY
              ? 'Add VITE_GEMINI_API_KEY in .env for Twi voice.'
              : 'Enable Gemini Natural Voice in Settings for Twi.'
        );
        return;
      }

      speakWithBrowserFallback(clean, key);
    },
    [
      speakingKey,
      loadingVoiceKey,
      stopSpeaking,
      useNaturalVoice,
      offlineDataMode,
      lang,
      speechSpeed,
      showToast,
      speakWithBrowserFallback,
    ]
  );

  // ---- WEATHER (Open-Meteo, Africa/Accra timezone-exact) ----
  const getWeatherAdvisory = useCallback(() => {
    if (!weatherData) {
      return lang === 'tw' ? 'Ɛrehwɛ ewim tebea...' : 'Checking live weather conditions...';
    }
    const { humidity, rainProb, precip, wind, code } = weatherData;
    const isTwi = lang === 'tw';
    if (rainProb >= 55 || precip > 0.5 || code >= 51) {
      return isTwi
        ? 'Osuo bɛtɔ: Gyae nnubɔne pete seesei, na hwɛ wo afifideɛ nhini mu.'
        : 'Rain expected: Pause spraying now and check field drainage to prevent root rot.';
    }
    if (Math.round(wind) >= 20) {
      return isTwi
        ? 'Mframa bɔ dodo: Twɛn ma mframa no brɛ ase ansa na woapete nnubɔne.'
        : 'Strong winds: Delay spraying to prevent chemical drift.';
    }
    if (humidity >= 75) {
      return isTwi
        ? 'Ewim yɛ nsuo-nsuo: Hwɛ ahaban ase ansa na yareɛ atrɛ.'
        : 'High humidity: Inspect lower leaves closely for fungal spots or blight.';
    }
    return isTwi
      ? 'Ewim te yie: Bere pa a wobɛpete anaa wobɛdwuma afuo mu.'
      : 'Clear & calm: Good conditions for spraying, weeding, or drying harvests.';
  }, [weatherData, lang]);

  const fetchWeather = useCallback(
    async (cityName, customCoords = null, { forceLive = false, notifySuccess = false } = {}) => {
      const cfg = GHANA_CITIES[cityName] || GHANA_CITIES.Accra;
      const lat = customCoords?.lat ?? cfg.lat;
      const lon = customCoords?.lon ?? cfg.lon;
      const cacheKey = `${cityName}_${lat.toFixed(2)}_${lon.toFixed(2)}`;
      const cache = loadJSON(WEATHER_CACHE_KEY, {});
      const cachedEntry = cache[cacheKey];

      if (offlineDataMode && !forceLive) {
        if (cachedEntry) {
          setWeatherData(cachedEntry.current);
          setWeatherForecast(cachedEntry.forecast || []);
          setWeatherSource('cached');
          setWeatherUpdatedAt(cachedEntry.updatedAt);
        } else {
          setWeatherData(null);
          setWeatherForecast([]);
          setWeatherSource('offline');
          setWeatherUpdatedAt(null);
        }
        return;
      }

      setIsWeatherLoading(true);
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code&hourly=precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=4&timezone=Africa%2FAccra`;

      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const current = json.current || {};
        const currentHourKey = typeof current.time === 'string' ? current.time.slice(0, 13) : '';
        const hourlyTimes = json.hourly?.time || [];
        const matchedIdx = currentHourKey
          ? hourlyTimes.findIndex((t) => typeof t === 'string' && t.startsWith(currentHourKey))
          : -1;
        const rainProb =
          matchedIdx >= 0
            ? json.hourly?.precipitation_probability?.[matchedIdx] ?? 0
            : json.hourly?.precipitation_probability?.[0] ?? 0;

        const nextWeather = {
          temp: current.temperature_2m ?? 0,
          humidity: current.relative_humidity_2m ?? 0,
          wind: current.wind_speed_10m ?? 0,
          precip: current.precipitation ?? 0,
          rainProb,
          code: current.weather_code ?? 0,
        };

        const daily = json.daily || {};
        const nextForecast = Array.isArray(daily.time)
          ? daily.time.slice(1, 4).map((dateStr, idx) => ({
              date: dateStr,
              code: daily.weather_code?.[idx + 1] ?? 2,
              max: Math.round(daily.temperature_2m_max?.[idx + 1] ?? 0),
              min: Math.round(daily.temperature_2m_min?.[idx + 1] ?? 0),
              rainProb: Math.round(daily.precipitation_probability_max?.[idx + 1] ?? 0),
            }))
          : [];

        const updatedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setWeatherData(nextWeather);
        setWeatherForecast(nextForecast);
        setWeatherSource('live');
        setWeatherUpdatedAt(updatedAt);
        cache[cacheKey] = { current: nextWeather, forecast: nextForecast, updatedAt };
        saveJSON(WEATHER_CACHE_KEY, cache);
        if (notifySuccess) showToast(`Weather updated for ${cityName}`);
      } catch {
        if (cachedEntry) {
          setWeatherData(cachedEntry.current);
          setWeatherForecast(cachedEntry.forecast || []);
          setWeatherSource('cached');
          setWeatherUpdatedAt(cachedEntry.updatedAt);
          if (notifySuccess) showToast(`Offline — showing saved weather for ${cityName}`);
        } else {
          setWeatherData(null);
          setWeatherForecast([]);
          setWeatherSource('offline');
          setWeatherUpdatedAt(null);
          if (notifySuccess) showToast('Could not fetch weather. Check your connection.');
        }
      } finally {
        setIsWeatherLoading(false);
      }
    },
    [offlineDataMode, showToast]
  );

  useEffect(() => {
    fetchWeather(weatherCity, weatherCoords);
  }, [weatherCity, weatherCoords, fetchWeather]);

  const handleUseGpsWeather = () => {
    if (!navigator.geolocation) {
      showToast('GPS is not supported on this device.');
      return;
    }
    showToast('Finding location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        setWeatherCity('My Location');
        setWeatherCoords(coords);
        fetchWeather('My Location', coords, { forceLive: true, notifySuccess: true });
      },
      () => showToast('Location denied. Choose a city manually.'),
      { timeout: 10000 }
    );
  };

  // ---- TAB 1: CAMERA & SCANNER ----
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  }, []);

  useEffect(() => {
    if (isCameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [isCameraOpen]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleOpenCamera = async () => {
    if (isScanning) return;
    if (isCameraOpen) {
      stopCamera();
      return;
    }
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        streamRef.current = stream;
        setCurrentDiagnosis(null);
        setScanError('');
        setIsCameraOpen(true);
      } catch {
        // Fallback to native camera capture (also works on HTTP phone testing!)
        cameraInputRef.current?.click();
      }
    } else {
      cameraInputRef.current?.click();
    }
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      showToast('Camera is still starting — try again.');
      return;
    }
    const maxDim = 1280;
    let { videoWidth: width, videoHeight: height } = video;
    if (width > maxDim || height > maxDim) {
      const scale = maxDim / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
    setCapturedImage(dataUrl);
    stopCamera();
    handleRunScan(dataUrl);
  };

  const handleScanFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    stopCamera();
    try {
      const compressed = await compressImageFile(file);
      setCapturedImage(compressed);
      handleRunScan(compressed);
    } catch (err) {
      showToast(err.message || 'Could not load image.');
    }
  };

  const handleRunScan = async (imageDataUrl = null) => {
    if (isScanning) return;
    const imgToUse = imageDataUrl || capturedImage;
    if (!imgToUse) return;
    stopSpeaking();
    setScanError('');
    setCurrentDiagnosis(null);

    if (offlineDataMode) {
      setScanError('Offline Mode is on. Turn it off in Settings to scan.');
      return;
    }
    setIsScanning(true);

    try {
      const match = imgToUse.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!match) throw new Error('Invalid image format.');
      const [, mimeType, base64Data] = match;

      const prompt = `You are an expert Ghanaian agronomist inspecting a plant/crop photo.
Respond in ${langLabel} strictly as valid JSON:
{
  "status": "healthy" | "diseased" | "not_plant",
  "crop": "Crop or plant name, or 'Not a Plant'",
  "disease": "Disease/pest name, 'Healthy Plant', or 'No crop detected'",
  "confidence": "e.g. 90%",
  "summary": "1 concise sentence describing what is visible",
  "steps": ["practical step 1", "practical step 2", "practical step 3"]
}
For healthy plants, give 3 preventive care steps. For non-plant images, explain how to take a clearer close-up photo.`;

      const data = await callGemini({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }, { inlineData: { mimeType, data: base64Data } }],
          },
        ],
        generationConfig: { responseMimeType: 'application/json' },
      });

      const parsed = parseJsonSafely(data?.candidates?.[0]?.content?.parts?.[0]?.text);
      if (!parsed.crop || !parsed.disease || !Array.isArray(parsed.steps)) {
        throw new Error('Unexpected response format.');
      }

      const status =
        parsed.status === 'healthy' || parsed.status === 'diseased' || parsed.status === 'not_plant'
          ? parsed.status
          : /healthy/i.test(parsed.disease)
            ? 'healthy'
            : /not a plant|no crop/i.test(parsed.disease)
              ? 'not_plant'
              : 'diseased';

      const result = {
        id: Date.now(),
        status,
        crop: String(parsed.crop),
        disease: String(parsed.disease),
        confidence: String(parsed.confidence || '85%'),
        summary: parsed.summary ? String(parsed.summary) : '',
        steps: parsed.steps.map(String).slice(0, 3),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: getTodayKey(),
      };

      setCurrentDiagnosis(result);
      setScanHistory((prev) => [result, ...prev]);

      if (autoReadAloud) {
        speakText(`${result.crop}. ${result.disease}. ${result.summary} ${result.steps.join('. ')}`, 'scan');
      }
    } catch (err) {
      setScanError(err.message || 'Could not analyze photo.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleClearScan = () => {
    stopCamera();
    stopSpeaking();
    setCapturedImage(null);
    setCurrentDiagnosis(null);
    setScanError('');
  };

  // ---- SHARED MICROPHONE RECORDER (for BOTH AI Tab and Farmers Tab!) ----
  const stopMic = useCallback(() => {
    if (recTimerRef.current) {
      clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    recTargetRef.current = null;
    setActiveRecTarget(null);
    setRecSeconds(0);
  }, []);

  useEffect(() => {
    return () => {
      stopMic();
    };
  }, [stopMic]);

  // ---- TAB 2: GENERAL FARM AI (Disease + Advice + Calculations + Records) ----
  const runFarmAi = useCallback(
    async ({ text = '', audioBlob = null, imageDataUrl = null }) => {
      if (isAiLoading) return;
      if (offlineDataMode) {
        setAiError('Offline Mode is on. Turn it off in Settings to use Farm AI.');
        return;
      }
      if (!text.trim() && !audioBlob && !imageDataUrl) return;

      stopSpeaking();
      setAiError('');
      setIsAiLoading(true);

      try {
        const weatherContext = weatherData
          ? `Live weather (${weatherCity}): ${Math.round(weatherData.temp)}°C, ${Math.round(
              weatherData.humidity
            )}% humidity, ${Math.round(weatherData.rainProb)}% rain chance.`
          : `Location: ${weatherCity}, Ghana.`;

        const profileContext =
          profile.location || profile.farmSize || profile.crops
            ? `Farmer profile — location: ${profile.location || 'Ghana'}, size: ${
                profile.farmSize || 'unspecified'
              }, crops: ${profile.crops || 'unspecified'}.`
            : 'Location: Ghana.';

        const recentContext = aiLogs
          .slice(0, 4)
          .reverse()
          .map((l) => `User: ${l.prompt}\nAI: ${l.answer}`)
          .join('\n---\n');

        const prompt = `You are AgriSense, a complete practical Ghanaian farm assistant.
You help with ALL farm work:
- "disease": identifying crop diseases, pests, deficiencies, and safe treatment/prevention
- "advice": planting, soil care, irrigation, weeding, spraying timing, harvesting, storage, livestock
- "calc": any math, fertilizer/NPK dosage, pesticide mixing, seed rate, land area conversion, profit/loss
- "sale" / "expense" / "harvest": recording real farm sales, debts owed, expenses, and harvests in GHS

${profileContext}
${weatherContext}
${recentContext ? `Recent conversation:\n${recentContext}\n` : ''}

Respond in ${langLabel} strictly as valid JSON:
{
  "category": "disease" | "advice" | "calc" | "sale" | "expense" | "harvest",
  "transcript": "What the user asked, typed, or said",
  "title": "Short 3-6 word heading",
  "answer": "Clear direct answer (short & practical)",
  "expression": "Math formula only if calculation/transaction, else empty string",
  "steps": ["optional short actionable bullet 1", "bullet 2"],
  "entry": {
    "item": "Short label for record",
    "crop": "Crop name or empty",
    "qty": "Quantity string or empty",
    "bags": 0,
    "paid": 0,
    "owes": 0,
    "expense": 0,
    "total": 0
  }
}
Numeric rules for "entry": plain numbers only.
- "sale": total = sale total, paid = amount paid (default total if unspecified), owes = total - paid.
- "expense": expense = total spent, total = total spent.
- "harvest": bags = bag count, total = revenue if price given else 0, paid = total if sold else 0.
- "disease", "advice", "calc": leave all numeric fields 0 unless recording a transaction.
${text.trim() ? `User message: "${text.trim()}"` : ''}
${audioBlob ? 'Listen to the attached audio (English or Twi) and respond in ' + langLabel + '.' : ''}
${imageDataUrl ? 'Inspect the attached plant/farm photo as part of your answer.' : ''}`;

        const parts = [{ text: prompt }];
        if (audioBlob) {
          const base64Audio = await blobToBase64(audioBlob);
          const mimeType = audioBlob.type ? audioBlob.type.split(';')[0] : 'audio/webm';
          parts.push({ inlineData: { mimeType, data: base64Audio } });
        }
        if (imageDataUrl) {
          const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
          if (match) parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
        }

        const data = await callGemini({
          contents: [{ role: 'user', parts }],
          generationConfig: { responseMimeType: 'application/json' },
        });

        const parsed = parseJsonSafely(data?.candidates?.[0]?.content?.parts?.[0]?.text);
        const allowed = ['disease', 'advice', 'calc', 'sale', 'expense', 'harvest'];
        const category = allowed.includes(parsed.category) ? parsed.category : 'advice';
        const e = parsed.entry || {};

        const record = {
          id: Date.now(),
          category,
          prompt: String(parsed.transcript || text.trim() || (imageDataUrl ? 'Photo question' : 'Voice question')),
          title: String(parsed.title || category.toUpperCase()),
          answer: String(parsed.answer || ''),
          expression: String(parsed.expression || ''),
          steps: Array.isArray(parsed.steps) ? parsed.steps.map(String).slice(0, 4) : [],
          item: String(e.item || parsed.title || 'Farm Entry'),
          crop: String(e.crop || ''),
          qty: String(e.qty || ''),
          bags: Math.max(0, Number(e.bags) || 0),
          paid: Math.max(0, Number(e.paid) || 0),
          owes: Math.max(0, Number(e.owes) || 0),
          expense: Math.max(0, Number(e.expense) || 0),
          total: Math.max(0, Number(e.total) || 0),
          lang: langLabel,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: getTodayKey(),
        };

        setAiLogs((prev) => [record, ...prev]);
        setAiInput('');
        setAiAttachment(null);

        if (autoReadAloud && record.answer) {
          speakText(`${record.title}. ${record.answer}`, `ai-${record.id}`);
        }
      } catch (err) {
        setAiError(err.message || 'Could not reach Gemini AI.');
      } finally {
        setIsAiLoading(false);
      }
    },
    [
      isAiLoading,
      offlineDataMode,
      weatherData,
      weatherCity,
      profile,
      aiLogs,
      langLabel,
      autoReadAloud,
      stopSpeaking,
      speakText,
    ]
  );

  // ---- TAB 3: FARMERS VOICE/TEXT ADVISOR ----
  const runHubAdvisor = useCallback(
    async ({ text = '', audioBlob = null }) => {
      if (isHubLoading) return;
      if (offlineDataMode) {
        showToast('Offline Mode is on. Turn it off in Settings for AI advice.');
        return;
      }
      if (!text.trim() && !audioBlob) return;

      stopSpeaking();
      setIsHubLoading(true);
      try {
        const weatherContext = weatherData
          ? `Weather in ${weatherCity}, Ghana: ${Math.round(weatherData.temp)}°C, ${Math.round(
              weatherData.humidity
            )}% humidity, ${Math.round(weatherData.wind)} km/h wind, ${Math.round(
              weatherData.rainProb
            )}% rain chance.`
          : `Location: ${weatherCity}, Ghana.`;

        const prompt = `You are AgriSense, a helpful Ghanaian farming voice advisor.
${weatherContext}
${profile.crops ? `Farmer grows: ${profile.crops}.` : ''}
Respond in ${langLabel} strictly as valid JSON:
{
  "question": "Short summary of what the farmer asked or said",
  "answer": "Helpful, practical advice in 2-4 clear natural sentences suitable for reading aloud"
}
${text.trim() ? `Farmer question: "${text.trim()}"` : 'Listen to the attached audio (English or Twi) and answer the farmer clearly.'}`;

        const parts = [{ text: prompt }];
        if (audioBlob) {
          const base64Audio = await blobToBase64(audioBlob);
          const mimeType = audioBlob.type ? audioBlob.type.split(';')[0] : 'audio/webm';
          parts.push({ inlineData: { mimeType, data: base64Audio } });
        }

        const data = await callGemini({
          contents: [{ role: 'user', parts }],
          generationConfig: { responseMimeType: 'application/json' },
        });
        const parsed = parseJsonSafely(data?.candidates?.[0]?.content?.parts?.[0]?.text);
        const reply = {
          question: String(parsed.question || text.trim() || 'Voice question'),
          answer: String(parsed.answer || ''),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setHubReply(reply);
        setHubQuestion('');

        // Always speak back nicely when the user used the mic OR autoReadAloud is enabled
        if ((audioBlob || autoReadAloud) && reply.answer) {
          speakText(reply.answer, 'hub');
        }
      } catch (err) {
        showToast(err.message || 'Could not reach Gemini AI.');
      } finally {
        setIsHubLoading(false);
      }
    },
    [isHubLoading, offlineDataMode, weatherData, weatherCity, profile.crops, langLabel, autoReadAloud, stopSpeaking, speakText, showToast]
  );

  // Unified Mic Toggle for AI Tab or Farmers Tab
  const toggleRecording = async (target) => {
    if (activeRecTarget === target && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      return;
    }
    if (activeRecTarget) stopMic();
    if (isAiLoading || isHubLoading) return;
    if (offlineDataMode) {
      showToast('Offline Mode is on. Turn it off in Settings to use voice AI.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('Voice recording requires HTTPS or localhost on a modern browser.');
      return;
    }

    try {
      stopSpeaking();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      audioChunksRef.current = [];
      recTargetRef.current = target;

      const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported?.(m)) || '';
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const who = recTargetRef.current;
        const blobType = recorder.mimeType || chosenMime || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: blobType });
        stopMic();
        if (audioBlob.size <= 500) {
          showToast('Recording was too short. Try again.');
          return;
        }
        if (who === 'ai') {
          runFarmAi({ text: aiInput, audioBlob, imageDataUrl: aiAttachment });
        } else if (who === 'farmers') {
          runHubAdvisor({ audioBlob });
        }
      };

      recorder.start();
      setActiveRecTarget(target);
      setRecSeconds(0);
      recTimerRef.current = setInterval(() => {
        setRecSeconds((prev) => {
          if (prev >= 24) {
            if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop();
            return 25;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      stopMic();
      showToast('Microphone blocked. Allow mic permission or use HTTPS on phone.');
    }
  };

  const handleAiPhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setAiAttachment(compressed);
    } catch (err) {
      showToast(err.message || 'Could not attach image.');
    }
  };

  const handleTabChange = (nextTab) => {
    if (nextTab === activeTab) return;
    stopSpeaking();
    if (nextTab !== 'scan') stopCamera();
    if (activeRecTarget) stopMic();
    setActiveTab(nextTab);
  };

  // ---- LOGGING ACTIONS ----
  const handleDeleteAiLog = (id) => {
    setAiLogs((prev) => prev.filter((item) => item.id !== id));
    showToast('Removed');
  };

  const handleMarkPaid = (id) => {
    setAiLogs((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              paid: item.paid + item.owes,
              owes: 0,
              answer: `${formatGHS(item.paid + item.owes)} (Paid in full)`,
            }
          : item
      )
    );
    showToast('Marked as paid');
  };

  const handleLogHarvest = (e) => {
    e.preventDefault();
    const bags = parseInt(harvestQty, 10);
    const price = parseFloat(harvestPrice);
    if (!Number.isFinite(bags) || bags <= 0) {
      showToast('Enter a valid number of bags.');
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      showToast('Enter a valid price per bag.');
      return;
    }
    const total = bags * price;
    setAiLogs((prev) => [
      {
        id: Date.now(),
        category: 'harvest',
        prompt: `${bags} bags of ${harvestCrop} at ${formatGHS(price)}/bag`,
        title: `${harvestCrop} Harvest`,
        answer: formatGHS(total),
        expression: `${bags} × ${price}`,
        steps: [],
        item: `${harvestCrop} Harvest`,
        crop: harvestCrop,
        qty: `${bags} bags`,
        bags,
        paid: total,
        owes: 0,
        expense: 0,
        total,
        lang: langLabel,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: getTodayKey(),
      },
      ...prev,
    ]);
    setShowHarvestModal(false);
    setHarvestQty('');
    setHarvestPrice('');
    showToast(`Saved ${bags} bags of ${harvestCrop}`);
  };

  const handleLogExpense = (e) => {
    e.preventDefault();
    const amount = parseFloat(expenseAmount);
    if (!expenseItem.trim() || !Number.isFinite(amount) || amount <= 0) {
      showToast('Enter an item and valid amount.');
      return;
    }
    setAiLogs((prev) => [
      {
        id: Date.now(),
        category: 'expense',
        prompt: `${expenseItem.trim()} (${expenseCategory})`,
        title: expenseItem.trim(),
        answer: `-${formatGHS(amount)}`,
        expression: '',
        steps: [],
        item: expenseItem.trim(),
        crop: '',
        qty: expenseCategory,
        bags: 0,
        paid: 0,
        owes: 0,
        expense: amount,
        total: amount,
        lang: langLabel,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: getTodayKey(),
      },
      ...prev,
    ]);
    setShowExpenseModal(false);
    setExpenseItem('');
    setExpenseAmount('');
    showToast(`Saved expense: ${formatGHS(amount)}`);
  };

  const handleReportOutbreak = (e) => {
    e.preventDefault();
    if (!outbreakCrop.trim() || !outbreakDisease.trim() || !outbreakLocation.trim()) {
      showToast('Fill in crop, disease, and town.');
      return;
    }
    setOutbreaks((prev) => [
      {
        id: Date.now(),
        crop: outbreakCrop.trim(),
        disease: outbreakDisease.trim(),
        location: outbreakLocation.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);
    setShowOutbreakModal(false);
    setOutbreakCrop('');
    setOutbreakDisease('');
    setOutbreakLocation('');
    showToast('Outbreak alert saved');
  };

  const handleSyncStatus = () => {
    if (offlineDataMode) {
      showToast('Offline Mode is on.');
    } else if (typeof navigator !== 'undefined' && !navigator.onLine) {
      showToast('No internet connection — data is stored on this device.');
    } else {
      showToast('Connected — data saved locally on this device.');
    }
  };

  const handleClearAll = () => {
    setScanHistory([]);
    setAiLogs([]);
    setOutbreaks([]);
    setCurrentDiagnosis(null);
    setHubReply(null);
    setShowClearModal(false);
    showToast('Local data cleared');
  };

  // ---- DERIVED TOTALS ----
  const stats = useMemo(() => {
    const todayKey = getTodayKey();
    let yieldBags = 0;
    let seasonSales = 0;
    let seasonExpenses = 0;
    let todaySales = 0;
    let totalDebts = 0;

    for (const item of aiLogs) {
      if (item.category === 'harvest') {
        yieldBags += Number(item.bags) || 0;
        const rev = Number(item.total) || Number(item.paid) || 0;
        seasonSales += rev;
        if (item.date === todayKey) todaySales += Number(item.paid) || 0;
      } else if (item.category === 'sale') {
        const rev = Number(item.total) > 0 ? Number(item.total) : (Number(item.paid) || 0) + (Number(item.owes) || 0);
        seasonSales += rev;
        if (item.date === todayKey) todaySales += Number(item.paid) || 0;
      } else if (item.category === 'expense') {
        seasonExpenses += Number(item.expense) || Number(item.total) || 0;
      }
      totalDebts += Number(item.owes) || 0;
    }

    return {
      yieldBags,
      seasonSales,
      seasonExpenses,
      netProfit: seasonSales - seasonExpenses,
      todaySales,
      totalDebts,
      totalScans: scanHistory.length,
    };
  }, [aiLogs, scanHistory]);

  const filteredAiLogs = useMemo(() => {
    if (aiCategory === 'all') return aiLogs;
    if (aiCategory === 'records') return aiLogs.filter((l) => ['sale', 'expense', 'harvest'].includes(l.category));
    return aiLogs.filter((l) => l.category === aiCategory);
  }, [aiLogs, aiCategory]);

  const goalPercent = Math.min(100, Math.round((stats.yieldBags / Math.max(1, harvestGoal)) * 100));
  const weatherMeta = weatherData
    ? describeWeatherCode(weatherData.code, lang)
    : { label: weatherSource === 'offline' ? (lang === 'tw' ? 'Nni hɔ' : 'Unavailable') : '...', icon: '⛅' };

  const catBadge = (cat) => {
    switch (cat) {
      case 'disease':
        return { label: 'Disease', cls: 'bg-[#FFF3E0] text-[#E65100]' };
      case 'calc':
        return { label: 'Calc', cls: 'bg-[#E1F5FE] text-[#0277BD]' };
      case 'sale':
        return { label: 'Sale', cls: 'bg-[#E1F5FE] text-[#0277BD]' };
      case 'expense':
        return { label: 'Expense', cls: 'bg-[#FFF3E0] text-[#E65100]' };
      case 'harvest':
        return { label: 'Harvest', cls: 'bg-[#E8F5E9] text-[#2E7D32]' };
      default:
        return { label: 'Advice', cls: 'bg-[#E8F5E9] text-[#2E7D32]' };
    }
  };

  const renderListenButton = (text, key, compact = false) => {
    const isLoading = loadingVoiceKey === key;
    const isPlaying = speakingKey === key;
    return (
      <button
        type="button"
        onClick={() => speakText(text, key)}
        className={`inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all active:scale-95 ${
          compact
            ? 'px-3 py-1.5 text-[11px] bg-[#E1F5FE] text-[#0277BD] hover:bg-[#B3E5FC]'
            : 'w-full py-3 px-4 text-xs bg-[#29B6F6] hover:bg-[#0288D1] text-white shadow-sm'
        }`}
      >
        {isLoading ? (
          <>
            <span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
            <span>{copy.loadingVoice}</span>
          </>
        ) : isPlaying ? (
          <>
            <div className="flex items-center gap-0.5 h-3.5">
              <div className={`ag-wave-bar ${compact ? '' : 'ag-wave-bar-light'}`} />
              <div className={`ag-wave-bar ${compact ? '' : 'ag-wave-bar-light'}`} />
              <div className={`ag-wave-bar ${compact ? '' : 'ag-wave-bar-light'}`} />
            </div>
            <span>{copy.stopVoice}</span>
          </>
        ) : (
          <>
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" />
            </svg>
            <span>{copy.listen}</span>
          </>
        )}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#EDF7EE] flex justify-center sm:py-5 sm:px-4 font-sans antialiased text-[#1E4D24]">
      <style>{`
        @keyframes wavePulse {
          0%, 100% { height: 5px; }
          50% { height: 18px; }
        }
        .ag-wave-bar {
          width: 3px;
          border-radius: 9999px;
          background-color: #0288D1;
          animation: wavePulse 0.8s ease-in-out infinite;
        }
        .ag-wave-bar-light {
          background-color: #FFFFFF;
        }
        .ag-wave-bar:nth-child(2) { animation-delay: 0.14s; }
        .ag-wave-bar:nth-child(3) { animation-delay: 0.28s; }
        .ag-wave-bar:nth-child(4) { animation-delay: 0.42s; }
        @keyframes laserScan {
          0% { top: 10%; }
          50% { top: 86%; }
          100% { top: 10%; }
        }
        .ag-scan-laser {
          position: absolute;
          left: 8%;
          right: 8%;
          height: 3px;
          border-radius: 9999px;
          background: linear-gradient(90deg, transparent, #B3E5FC, #29B6F6, #B3E5FC, transparent);
          box-shadow: 0 0 14px 3px rgba(41, 182, 246, 0.7);
          animation: laserScan 1.3s ease-in-out infinite;
        }
      `}</style>

      {/* Clean mobile-first app shell (full screen on phones, clean floating card on desktop) */}
      <div className="relative w-full max-w-[440px] h-[100dvh] sm:h-[850px] bg-white sm:rounded-[36px] sm:shadow-[0_24px_60px_rgba(46,125,50,0.14)] sm:border sm:border-[#D8F0DB] flex flex-col overflow-hidden">
        {/* Top App Bar */}
        <header className="safe-top bg-white/95 backdrop-blur-md px-5 pb-3 border-b border-[#EDF7EE] shrink-0 z-30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#E8F5E9] border border-[#D5EED8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-[#43A047]" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 19c0-7 5-13 14-14-1 9-7 14-14 14z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 19l6-6" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-[17px] font-extrabold tracking-tight text-[#1E4D24] leading-tight">AgriSense</h1>
              <p className="text-[11px] font-medium text-[#558B59] truncate">{copy.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                offlineDataMode ? 'bg-[#FFB74D]' : HAS_API_KEY ? 'bg-[#66BB6A]' : 'bg-[#EF5350]'
              }`}
              title={offlineDataMode ? 'Offline Mode' : HAS_API_KEY ? 'API Key Ready' : 'Missing API Key'}
            />
            <div className="relative">
              <select
                value={lang}
                onChange={(e) => {
                  stopSpeaking();
                  setLang(e.target.value);
                }}
                aria-label="Language"
                className="appearance-none bg-[#E1F5FE] border border-[#B3E5FC] text-[#0277BD] font-bold text-xs rounded-full pl-3.5 pr-7 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#4FC3F7] cursor-pointer"
              >
                <option value="en">English</option>
                <option value="tw">Twi</option>
              </select>
              <svg
                className="w-3.5 h-3.5 text-[#0277BD] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto no-scrollbar bg-white px-4 pt-4 pb-24">
          {toastMsg && (
            <div className="fixed sm:absolute top-16 left-1/2 -translate-x-1/2 z-50 max-w-[90%] bg-[#1E4D24] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-center">
              <span className="w-2 h-2 rounded-full bg-[#4FC3F7] shrink-0" />
              <span>{toastMsg}</span>
            </div>
          )}

          {/* ========================================== */}
          {/* TAB 1: CROP SCANNER (Ref Image 2 Aesthetic)*/}
          {/* ========================================== */}
          {activeTab === 'scan' && (
            <section className="space-y-4">
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleScanFile} className="hidden" />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleScanFile}
                className="hidden"
              />

              {!currentDiagnosis ? (
                <>
                  <div className="px-1">
                    <h2 className="text-xl font-extrabold text-[#1E4D24] tracking-tight">{copy.scanTitle}</h2>
                    <p className="text-xs text-[#558B59] mt-0.5">{copy.scanSub}</p>
                  </div>

                  {/* Botanical Full-Bleed Viewfinder (Image 2 Middle Screen Style) */}
                  <div className="relative w-full aspect-[4/4.35] rounded-[32px] overflow-hidden shadow-[0_12px_32px_rgba(67,160,71,0.14)] bg-[#E8F5E9]">
                    {isCameraOpen ? (
                      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                    ) : capturedImage ? (
                      <img src={capturedImage} alt="Selected plant" className="w-full h-full object-cover" />
                    ) : (
                      <img
                        src="/scanner-leaves.jpg"
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    )}

                    {/* Subtle white-green tint when idle */}
                    {!isCameraOpen && !capturedImage && (
                      <div className="absolute inset-0 bg-gradient-to-b from-[#1E4D24]/15 via-transparent to-[#1E4D24]/25" />
                    )}

                    {/* Floating circular top buttons (Image 2 style) */}
                    {(isCameraOpen || capturedImage) && (
                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-30">
                        <button
                          type="button"
                          onClick={isCameraOpen ? stopCamera : handleClearScan}
                          aria-label={copy.clear}
                          className="w-10 h-10 rounded-full glass-surface text-[#1E4D24] flex items-center justify-center shadow-sm active:scale-95"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}

                    {/* Center Glass Scan Frame with Crisp White Brackets */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-10">
                      <div className="relative w-full aspect-square rounded-[28px] border border-white/40 bg-white/15 backdrop-blur-[1px]">
                        <div className="absolute -top-0.5 -left-0.5 w-8 h-8 border-t-[3.5px] border-l-[3.5px] border-white rounded-tl-[22px]" />
                        <div className="absolute -top-0.5 -right-0.5 w-8 h-8 border-t-[3.5px] border-r-[3.5px] border-white rounded-tr-[22px]" />
                        <div className="absolute -bottom-0.5 -left-0.5 w-8 h-8 border-b-[3.5px] border-l-[3.5px] border-white rounded-bl-[22px]" />
                        <div className="absolute -bottom-0.5 -right-0.5 w-8 h-8 border-b-[3.5px] border-r-[3.5px] border-white rounded-br-[22px]" />
                        {isScanning && <div className="ag-scan-laser" />}
                      </div>
                    </div>

                    {/* Floating Bottom Glass Pill / Capture Button */}
                    <div className="absolute bottom-4 left-4 right-4 z-30 flex items-center justify-center">
                      {isCameraOpen ? (
                        <button
                          type="button"
                          onClick={handleCapturePhoto}
                          aria-label="Capture photo"
                          className="w-16 h-16 rounded-full bg-[#29B6F6] border-[5px] border-white shadow-xl flex items-center justify-center active:scale-95 transition-transform"
                        >
                          <span className="w-5 h-5 rounded-full bg-white" />
                        </button>
                      ) : isScanning ? (
                        <div className="glass-surface px-4 py-2.5 rounded-2xl shadow-md flex items-center gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#29B6F6] animate-ping" />
                          <span className="text-xs font-bold text-[#1E4D24]">{copy.analyzing}</span>
                        </div>
                      ) : !capturedImage ? (
                        <div className="glass-surface px-4 py-2.5 rounded-2xl shadow-sm flex items-center gap-2.5 w-full">
                          <div className="w-8 h-8 rounded-xl bg-[#E8F5E9] flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4 text-[#43A047]" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 19c0-7 5-13 14-14-1 9-7 14-14 14z" />
                            </svg>
                          </div>
                          <p className="text-xs font-semibold text-[#1E4D24]">{copy.frameHint}</p>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Primary Action Pills */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      id="btn-take-photo"
                      onClick={handleOpenCamera}
                      disabled={isScanning}
                      className="flex items-center justify-center gap-2 bg-[#66BB6A] hover:bg-[#4CAF50] active:scale-[0.98] disabled:opacity-60 text-white font-bold text-sm py-3.5 px-4 rounded-2xl shadow-[0_8px_20px_rgba(102,187,106,0.3)] transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <circle cx="12" cy="13" r="3" />
                      </svg>
                      <span>{isCameraOpen ? copy.closeCamera : copy.openCamera}</span>
                    </button>
                    <button
                      type="button"
                      id="btn-upload-photo"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isScanning}
                      className="flex items-center justify-center gap-2 bg-[#E1F5FE] hover:bg-[#B3E5FC] active:scale-[0.98] disabled:opacity-60 text-[#0277BD] font-bold text-sm py-3.5 px-4 rounded-2xl transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                      <span>{copy.uploadPhoto}</span>
                    </button>
                  </div>

                  {capturedImage && !isCameraOpen && !isScanning && (
                    <button
                      type="button"
                      onClick={() => handleRunScan(capturedImage)}
                      className="w-full py-2.5 rounded-2xl bg-[#F2FBF3] border border-[#D5EED8] text-[#2E7D32] text-xs font-bold"
                    >
                      {copy.scanAgain}
                    </button>
                  )}

                  {scanError && (
                    <div className="rounded-2xl bg-[#FFF3E0] border border-[#FFCC80] px-4 py-3 text-xs font-semibold text-[#E65100]">
                      {scanError}
                    </div>
                  )}
                </>
              ) : (
                /* Diagnosis Detail View (Image 2 Right Screen Aesthetic) */
                <div className="rounded-[32px] overflow-hidden border border-[#E5F5E7] shadow-[0_14px_34px_rgba(67,160,71,0.12)] bg-white">
                  <div className="relative bg-gradient-to-br from-[#DDF3E0] via-[#EEF9EF] to-[#E1F5FE]/60 p-4 pb-5">
                    <div className="flex items-center justify-between mb-3">
                      <button
                        type="button"
                        onClick={handleClearScan}
                        className="w-9 h-9 rounded-full bg-white/90 text-[#1E4D24] flex items-center justify-center shadow-sm"
                        aria-label="Back to scanner"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRunScan(capturedImage)}
                        className="px-3 py-1.5 rounded-full bg-white/90 text-[#0277BD] text-[11px] font-bold shadow-sm"
                      >
                        {copy.scanAgain}
                      </button>
                    </div>

                    <div className="grid grid-cols-[1.25fr_1fr] gap-3 items-center">
                      <div className="aspect-square rounded-[24px] overflow-hidden bg-white shadow-md border-2 border-white">
                        {capturedImage && (
                          <img src={capturedImage} alt={currentDiagnosis.crop} className="w-full h-full object-cover" />
                        )}
                      </div>

                      {/* Vertical metrics column matching Image 2 right screen */}
                      <div className="space-y-2.5 pl-1">
                        <div>
                          <span className="block text-[10px] font-semibold uppercase text-[#558B59]">{copy.crop}</span>
                          <span className="text-sm font-extrabold text-[#1E4D24]">{currentDiagnosis.crop}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-semibold uppercase text-[#558B59]">{copy.confidence}</span>
                          <span className="text-sm font-extrabold text-[#0277BD]">{currentDiagnosis.confidence}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-semibold uppercase text-[#558B59]">Status</span>
                          <span
                            className={`inline-block mt-0.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              currentDiagnosis.status === 'healthy'
                                ? 'bg-[#C8E6C9] text-[#1E4D24]'
                                : currentDiagnosis.status === 'not_plant'
                                  ? 'bg-[#B3E5FC] text-[#01579B]'
                                  : 'bg-[#FFE0B2] text-[#E65100]'
                            }`}
                          >
                            {currentDiagnosis.status === 'healthy'
                              ? copy.statusHealthy
                              : currentDiagnosis.status === 'not_plant'
                                ? copy.statusNotPlant
                                : copy.statusIssue}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-semibold uppercase text-[#558B59]">{copy.time}</span>
                          <span className="text-xs font-bold text-[#1E4D24]">{currentDiagnosis.time}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Detail Sheet */}
                  <div className="p-5 space-y-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-[#1E4D24] leading-tight">
                        {currentDiagnosis.disease}
                      </h2>
                      {currentDiagnosis.summary && (
                        <p className="text-xs text-[#4A6B4E] leading-relaxed mt-1.5">{currentDiagnosis.summary}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E7D32]">{copy.actions}</h3>
                      <div className="space-y-2">
                        {currentDiagnosis.steps.map((step, i) => (
                          <div key={i} className="flex items-start gap-2.5 bg-[#F2FBF3] rounded-2xl p-3">
                            <span className="w-5 h-5 rounded-full bg-[#66BB6A] text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                              {i + 1}
                            </span>
                            <p className="text-xs font-medium text-[#1E4D24] leading-snug">{step}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {renderListenButton(
                      `${currentDiagnosis.crop}. ${currentDiagnosis.disease}. ${currentDiagnosis.summary} ${currentDiagnosis.steps.join(
                        '. '
                      )}`,
                      'scan'
                    )}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ========================================== */}
          {/* TAB 2: GENERAL FARM AI (Ref Image 1 Style) */}
          {/* ========================================== */}
          {activeTab === 'ai' && (
            <section className="space-y-4">
              {/* Soft Botanical Welcome Card */}
              <div className="relative rounded-[28px] overflow-hidden border border-[#D8F0DB] shadow-sm">
                <img
                  src="/botanical-hero.jpg"
                  alt=""
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="absolute inset-0 w-full h-full object-cover object-right"
                />
                <div className="relative bg-gradient-to-r from-white/95 via-white/85 to-transparent p-4 pr-16">
                  <h2 className="text-xl font-extrabold text-[#1E4D24] tracking-tight">{copy.aiTitle}</h2>
                  <p className="text-xs text-[#4A6B4E] mt-0.5 leading-snug">{copy.aiSub}</p>
                </div>
              </div>

              {/* Icon-Tile Category Filter Row (Image 1 Style) */}
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  {
                    id: 'all',
                    label: copy.aiCats.all,
                    icon: (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <rect x="4" y="4" width="6" height="6" rx="1.5" />
                        <rect x="14" y="4" width="6" height="6" rx="1.5" />
                        <rect x="4" y="14" width="6" height="6" rx="1.5" />
                        <rect x="14" y="14" width="6" height="6" rx="1.5" />
                      </svg>
                    ),
                  },
                  {
                    id: 'disease',
                    label: copy.aiCats.disease,
                    icon: (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 19c0-7 5-13 14-14-1 9-7 14-14 14z" />
                        <circle cx="12" cy="11" r="1.5" fill="currentColor" />
                      </svg>
                    ),
                  },
                  {
                    id: 'advice',
                    label: copy.aiCats.advice,
                    icon: (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3a6 6 0 00-4 10.5V16a2 2 0 002 2h4a2 2 0 002-2v-2.5A6 6 0 0012 3z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 21h4" />
                      </svg>
                    ),
                  },
                  {
                    id: 'calc',
                    label: copy.aiCats.calc,
                    icon: (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <rect x="4" y="3" width="16" height="18" rx="3" />
                        <path strokeLinecap="round" d="M8 7h8M8 12h2m4 0h2m-8 4h2m4 0h2" />
                      </svg>
                    ),
                  },
                  {
                    id: 'records',
                    label: copy.aiCats.records,
                    icon: (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5h6M9 9h6M9 13h4M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z" />
                      </svg>
                    ),
                  },
                ].map((cat) => {
                  const active = aiCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setAiCategory(cat.id)}
                      className="flex flex-col items-center gap-1"
                    >
                      <span
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                          active
                            ? 'bg-[#66BB6A] text-white shadow-sm'
                            : 'bg-[#F2FBF3] text-[#2E7D32] border border-[#E5F5E7]'
                        }`}
                      >
                        {cat.icon}
                      </span>
                      <span className={`text-[10px] font-bold ${active ? 'text-[#1E4D24]' : 'text-[#558B59]'}`}>
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Clean Pill Composer (Text + Photo + Mic + Send) */}
              <input ref={aiPhotoRef} type="file" accept="image/*" onChange={handleAiPhotoSelect} className="hidden" />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runFarmAi({ text: aiInput, imageDataUrl: aiAttachment });
                }}
                className="space-y-2.5"
              >
                {aiAttachment && (
                  <div className="flex items-center gap-2 bg-[#F2FBF3] border border-[#D8F0DB] rounded-2xl p-2">
                    <img src={aiAttachment} alt="Attached" className="w-11 h-11 rounded-xl object-cover" />
                    <span className="text-xs font-semibold text-[#1E4D24] flex-1">Photo attached</span>
                    <button
                      type="button"
                      onClick={() => setAiAttachment(null)}
                      className="w-7 h-7 rounded-full bg-white text-[#C62828] font-bold text-sm"
                    >
                      ×
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-1.5 bg-[#F2FBF3] border border-[#D5EED8] rounded-full p-1.5 pl-3 focus-within:border-[#4FC3F7] focus-within:bg-white transition-all shadow-sm">
                  <button
                    type="button"
                    onClick={() => aiPhotoRef.current?.click()}
                    disabled={isAiLoading}
                    aria-label="Attach plant photo"
                    className="w-8 h-8 rounded-full text-[#2E7D32] hover:bg-[#E5F5E7] flex items-center justify-center shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 15l-5-5L5 21M3 5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5z" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                    </svg>
                  </button>

                  <input
                    id="input-ai-ask"
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    disabled={isAiLoading || activeRecTarget === 'ai'}
                    placeholder={copy.aiPlaceholder}
                    className="flex-1 min-w-0 bg-transparent text-xs font-medium text-[#1E4D24] placeholder-[#6B9A6E] focus:outline-none"
                  />

                  <button
                    type="button"
                    id="btn-ai-mic"
                    onClick={() => toggleRecording('ai')}
                    disabled={isAiLoading}
                    aria-label="Speak to Farm AI"
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-95 ${
                      activeRecTarget === 'ai'
                        ? 'bg-[#29B6F6] text-white shadow-md scale-105'
                        : 'bg-[#E1F5FE] text-[#0277BD] hover:bg-[#B3E5FC]'
                    }`}
                  >
                    {activeRecTarget === 'ai' ? (
                      <span className="w-3 h-3 rounded-sm bg-white" />
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 10v2a7 7 0 01-14 0v-2M12 19v4" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="submit"
                    id="btn-ai-send"
                    disabled={isAiLoading || activeRecTarget === 'ai' || (!aiInput.trim() && !aiAttachment)}
                    className="h-9 px-3.5 rounded-full bg-[#66BB6A] hover:bg-[#4CAF50] disabled:opacity-45 text-white text-xs font-bold shrink-0 transition-all"
                  >
                    {copy.askShort}
                  </button>
                </div>

                {/* Live Voice / Loading status */}
                {activeRecTarget === 'ai' && (
                  <div className="flex items-center justify-center gap-2 py-2 px-4 rounded-2xl bg-[#E1F5FE] text-[#0277BD]">
                    <div className="flex items-center gap-0.5 h-4">
                      <div className="ag-wave-bar" />
                      <div className="ag-wave-bar" />
                      <div className="ag-wave-bar" />
                    </div>
                    <span className="text-xs font-bold">
                      {copy.recActive} (0:{String(recSeconds).padStart(2, '0')})
                    </span>
                  </div>
                )}

                {isAiLoading && (
                  <div className="flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#F2FBF3] text-[#2E7D32]">
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-[#66BB6A] border-t-transparent animate-spin" />
                    <span className="text-xs font-bold">{copy.aiThinking}</span>
                  </div>
                )}
              </form>

              {aiError && (
                <div className="rounded-2xl bg-[#FFF3E0] border border-[#FFCC80] px-4 py-3 text-xs font-semibold text-[#E65100]">
                  {aiError}
                </div>
              )}

              {/* AI Responses & Saved Records */}
              {filteredAiLogs.length === 0 ? (
                <div className="rounded-[26px] bg-[#F2FBF3] border border-[#E5F5E7] p-6 text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-white text-[#66BB6A] flex items-center justify-center mx-auto shadow-sm">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a7 7 0 00-4 12.7V17a2 2 0 002 2h4a2 2 0 002-2v-2.3A7 7 0 0012 2z" />
                    </svg>
                  </div>
                  <p className="text-xs text-[#4A6B4E] leading-relaxed">{copy.aiEmpty}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredAiLogs.map((log) => {
                    const meta = catBadge(log.category);
                    return (
                      <article
                        key={log.id}
                        className="rounded-[24px] border border-[#E5F5E7] bg-white p-4 shadow-[0_6px_18px_rgba(67,160,71,0.06)] space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${meta.cls}`}>
                            {meta.label}
                          </span>
                          <span className="text-[10px] font-medium text-[#6B9A6E]">
                            {log.lang} • {log.time}
                          </span>
                        </div>

                        <p className="text-xs font-medium text-[#558B59] bg-[#F2FBF3] rounded-xl px-3 py-2">
                          {log.prompt}
                        </p>

                        <div>
                          <h3 className="text-sm font-extrabold text-[#1E4D24]">{log.title}</h3>
                          {log.expression && (
                            <p className="text-xs font-mono font-bold text-[#0277BD] mt-0.5">{log.expression}</p>
                          )}
                          <p className="text-xs text-[#1E4D24] leading-relaxed mt-1">{log.answer}</p>
                        </div>

                        {log.steps?.length > 0 && (
                          <ul className="space-y-1 text-[11px] text-[#4A6B4E] bg-[#F8FCF8] rounded-xl p-2.5">
                            {log.steps.map((s, i) => (
                              <li key={i}>• {s}</li>
                            ))}
                          </ul>
                        )}

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="flex items-center gap-1.5">
                            {renderListenButton(`${log.title}. ${log.answer}`, `ai-${log.id}`, true)}
                            {log.owes > 0 && (
                              <button
                                type="button"
                                onClick={() => handleMarkPaid(log.id)}
                                className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#E8F5E9] text-[#2E7D32]"
                              >
                                {copy.markPaid}
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteAiLog(log.id)}
                            className="text-[11px] font-semibold text-[#C62828] px-2 py-1"
                          >
                            {copy.remove}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ========================================== */}
          {/* TAB 3: FARMERS (Weather + Voice Mic Hub)   */}
          {/* ========================================== */}
          {activeTab === 'farmers' && (
            <section className="space-y-4">
              {/* Botanical Glass Hero Weather Card (Image 1 Hero Aesthetic) */}
              <div className="relative rounded-[30px] overflow-hidden border border-[#B3E5FC] shadow-[0_10px_28px_rgba(3,169,244,0.12)]">
                <img
                  src="/botanical-hero.jpg"
                  alt=""
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="absolute inset-0 w-full h-full object-cover object-right opacity-65"
                />
                <div className="relative bg-gradient-to-br from-[#E1F5FE]/92 via-white/88 to-[#E8F5E9]/88 backdrop-blur-md p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-3xl leading-none" aria-hidden="true">
                        {weatherMeta.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-2xl font-extrabold text-[#1E4D24] leading-none">
                            {isWeatherLoading ? '--' : weatherData ? `${Math.round(weatherData.temp)}°C` : '--'}
                          </span>
                          <span
                            className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              weatherSource === 'live'
                                ? 'bg-[#29B6F6] text-white'
                                : 'bg-white/90 text-[#0277BD]'
                            }`}
                          >
                            {weatherSource === 'live' ? 'Live' : weatherSource === 'cached' ? 'Cached' : 'Offline'}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-[#4A6B4E] mt-0.5 truncate">
                          {weatherMeta.label}
                          {weatherUpdatedAt ? ` • ${weatherUpdatedAt}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <div className="relative">
                        <select
                          value={GHANA_CITIES[weatherCity] ? weatherCity : 'Accra'}
                          onChange={(e) => {
                            const city = e.target.value;
                            setWeatherCoords(null);
                            setWeatherCity(city);
                            fetchWeather(city, null, { notifySuccess: true });
                          }}
                          aria-label="Select city"
                          className="appearance-none bg-white/95 border border-[#B3E5FC] text-[#1E4D24] font-bold text-[11px] rounded-full pl-2.5 pr-6 py-1.5 focus:outline-none"
                        >
                          {Object.keys(GHANA_CITIES).map((city) => (
                            <option key={city} value={city}>
                              {city}
                            </option>
                          ))}
                        </select>
                        <svg
                          className="w-3 h-3 text-[#0277BD] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <button
                        type="button"
                        onClick={handleUseGpsWeather}
                        className="px-2 h-7 rounded-full bg-white/95 border border-[#B3E5FC] text-[#0277BD] text-[10px] font-bold"
                      >
                        {copy.gps}
                      </button>
                      <button
                        type="button"
                        onClick={() => fetchWeather(weatherCity, weatherCoords, { forceLive: true, notifySuccess: true })}
                        disabled={isWeatherLoading}
                        aria-label="Refresh weather"
                        className="w-7 h-7 rounded-full bg-white/95 border border-[#B3E5FC] text-[#0277BD] flex items-center justify-center disabled:opacity-50"
                      >
                        <svg
                          className={`w-3.5 h-3.5 ${isWeatherLoading ? 'animate-spin' : ''}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white/85 rounded-2xl py-2 px-1 border border-white">
                      <span className="block text-[9px] font-bold uppercase text-[#558B59]">{copy.humidity}</span>
                      <span className="text-xs font-extrabold text-[#1E4D24]">
                        {weatherData ? `${Math.round(weatherData.humidity)}%` : '--'}
                      </span>
                    </div>
                    <div className="bg-white/85 rounded-2xl py-2 px-1 border border-white">
                      <span className="block text-[9px] font-bold uppercase text-[#558B59]">{copy.wind}</span>
                      <span className="text-xs font-extrabold text-[#1E4D24]">
                        {weatherData ? `${Math.round(weatherData.wind)} km/h` : '--'}
                      </span>
                    </div>
                    <div className="bg-white/85 rounded-2xl py-2 px-1 border border-white">
                      <span className="block text-[9px] font-bold uppercase text-[#0277BD]">{copy.rain}</span>
                      <span className="text-xs font-extrabold text-[#0277BD]">
                        {weatherData ? `${Math.round(weatherData.rainProb)}%` : '--'}
                      </span>
                    </div>
                  </div>

                  {weatherForecast.length > 0 && (
                    <div className="grid grid-cols-3 gap-1.5">
                      {weatherForecast.map((day) => {
                        const meta = describeWeatherCode(day.code, lang);
                        return (
                          <div key={day.date} className="bg-white/75 rounded-xl py-1.5 px-2 text-center border border-white">
                            <span className="block text-[10px] font-bold text-[#1E4D24]">
                              {formatDayShort(day.date)} {meta.icon}
                            </span>
                            <span className="block text-[10px] font-semibold text-[#558B59]">
                              {day.min}°–{day.max}°
                            </span>
                            <span className="block text-[9px] font-bold text-[#0277BD]">{day.rainProb}%</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="bg-white/85 rounded-2xl px-3 py-2 flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#66BB6A] mt-1.5 shrink-0" />
                    <p className="text-[11px] font-semibold text-[#1E4D24] leading-snug">{getWeatherAdvisory()}</p>
                  </div>
                </div>
              </div>

              {/* PROMINENT VOICE FARM ADVISOR WITH MIC BUTTON */}
              <div className="rounded-[28px] bg-[#F2FBF3] border border-[#D8F0DB] p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-[#1E4D24]">{copy.voiceAdvisor}</h3>
                    <p className="text-[11px] text-[#558B59] mt-0.5">{copy.voiceAdvisorSub}</p>
                  </div>

                  <button
                    type="button"
                    id="btn-farmers-mic"
                    onClick={() => toggleRecording('farmers')}
                    disabled={isHubLoading}
                    aria-label="Tap to speak with Farm AI"
                    className={`w-14 h-14 rounded-full text-white flex items-center justify-center shrink-0 transition-all active:scale-95 shadow-lg border-4 ${
                      activeRecTarget === 'farmers'
                        ? 'bg-[#29B6F6] border-[#B3E5FC] scale-105'
                        : 'bg-[#66BB6A] hover:bg-[#4CAF50] border-white'
                    }`}
                  >
                    {activeRecTarget === 'farmers' ? (
                      <span className="w-4 h-4 rounded-sm bg-white" />
                    ) : (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
                      </svg>
                    )}
                  </button>
                </div>

                {activeRecTarget === 'farmers' && (
                  <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-2xl bg-[#E1F5FE] text-[#0277BD]">
                    <div className="flex items-center gap-0.5 h-4">
                      <div className="ag-wave-bar" />
                      <div className="ag-wave-bar" />
                      <div className="ag-wave-bar" />
                    </div>
                    <span className="text-xs font-bold">
                      {copy.recActive} (0:{String(recSeconds).padStart(2, '0')})
                    </span>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runHubAdvisor({ text: hubQuestion });
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={hubQuestion}
                    onChange={(e) => setHubQuestion(e.target.value)}
                    disabled={isHubLoading || activeRecTarget === 'farmers'}
                    placeholder={copy.askPlaceholder}
                    className="flex-1 min-w-0 bg-white px-3.5 py-2.5 text-xs rounded-full border border-[#D5EED8] focus:border-[#4FC3F7] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isHubLoading || !hubQuestion.trim()}
                    className="px-4 py-2.5 rounded-full bg-[#29B6F6] hover:bg-[#0288D1] disabled:opacity-45 text-white text-xs font-bold shrink-0"
                  >
                    {copy.askBtn}
                  </button>
                </form>

                {isHubLoading && (
                  <div className="flex items-center justify-center gap-2 py-2 bg-white rounded-2xl text-[#0277BD]">
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-[#29B6F6] border-t-transparent animate-spin" />
                    <span className="text-xs font-bold">{copy.aiThinking}</span>
                  </div>
                )}

                {hubReply && (
                  <div className="bg-white rounded-2xl p-3.5 space-y-2 border border-[#E5F5E7]">
                    <p className="text-[11px] font-semibold text-[#558B59]">{hubReply.question}</p>
                    <p className="text-xs font-medium text-[#1E4D24] leading-relaxed">{hubReply.answer}</p>
                    <div className="flex items-center justify-between pt-1">
                      {renderListenButton(hubReply.answer, 'hub', true)}
                      <span className="text-[10px] text-[#6B9A6E]">{hubReply.time}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Farm Productivity */}
              <div className="rounded-[28px] bg-white border border-[#E5F5E7] p-4 space-y-3 shadow-[0_6px_18px_rgba(67,160,71,0.06)]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#1E4D24]">{copy.productivity}</h3>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowHarvestModal(true)}
                      className="text-[11px] font-bold text-white bg-[#66BB6A] hover:bg-[#4CAF50] px-3 py-1 rounded-full"
                    >
                      {copy.logHarvest}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowExpenseModal(true)}
                      className="text-[11px] font-bold text-[#0277BD] bg-[#E1F5FE] hover:bg-[#B3E5FC] px-3 py-1 rounded-full"
                    >
                      {copy.logExpense}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span className="text-[#558B59]">{copy.yieldGoal}</span>
                    <span className="text-[#0277BD]">
                      {stats.yieldBags} / {harvestGoal} ({goalPercent}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#EDF7EE] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#66BB6A] to-[#29B6F6] rounded-full transition-all duration-500"
                      style={{ width: `${goalPercent}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-[#F2FBF3] rounded-2xl p-2.5">
                    <span className="block text-[9px] font-bold uppercase text-[#558B59]">{copy.sales}</span>
                    <span className="text-[11px] font-extrabold text-[#1E4D24]">{formatGHS(stats.seasonSales)}</span>
                  </div>
                  <div className="bg-[#E1F5FE]/70 rounded-2xl p-2.5">
                    <span className="block text-[9px] font-bold uppercase text-[#0277BD]">{copy.expenses}</span>
                    <span className="text-[11px] font-extrabold text-[#1E4D24]">{formatGHS(stats.seasonExpenses)}</span>
                  </div>
                  <div className={`rounded-2xl p-2.5 ${stats.netProfit >= 0 ? 'bg-[#E8F5E9]' : 'bg-[#FFEBEE]'}`}>
                    <span
                      className={`block text-[9px] font-bold uppercase ${
                        stats.netProfit >= 0 ? 'text-[#2E7D32]' : 'text-[#C62828]'
                      }`}
                    >
                      {copy.profit}
                    </span>
                    <span
                      className={`text-[11px] font-extrabold ${
                        stats.netProfit >= 0 ? 'text-[#1E4D24]' : 'text-[#C62828]'
                      }`}
                    >
                      {formatGHS(stats.netProfit)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Community Alerts */}
              <div className="rounded-[28px] bg-white border border-[#E5F5E7] p-4 space-y-3 shadow-[0_6px_18px_rgba(67,160,71,0.06)]">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#1E4D24]">{copy.alerts}</h3>
                  <button
                    type="button"
                    onClick={() => setShowOutbreakModal(true)}
                    className="text-xs font-bold text-[#0277BD] bg-[#E1F5FE] px-3 py-1 rounded-full"
                  >
                    {copy.reportAlert}
                  </button>
                </div>

                {outbreaks.length === 0 ? (
                  <p className="text-xs text-[#558B59] bg-[#F2FBF3] rounded-2xl p-3 text-center">{copy.noAlerts}</p>
                ) : (
                  <div className="space-y-2">
                    {outbreaks.map((alert) => (
                      <div key={alert.id} className="bg-[#F2FBF3] rounded-2xl p-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E4D24] truncate">
                            {alert.crop}: {alert.disease}
                          </p>
                          <p className="text-[10px] text-[#558B59]">
                            {alert.location} • {alert.time}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOutbreaks((prev) => prev.filter((a) => a.id !== alert.id))}
                          className="text-[10px] font-bold text-[#C62828] shrink-0"
                        >
                          {copy.remove}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ========================================== */}
          {/* TAB 4: HISTORY                             */}
          {/* ========================================== */}
          {activeTab === 'history' && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-[#1E4D24]">{copy.historyTitle}</h2>
                  <p className="text-xs text-[#558B59]">{copy.historySub}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSyncStatus}
                  className="bg-[#E1F5FE] text-[#0277BD] text-xs font-bold px-3.5 py-1.5 rounded-full"
                >
                  {copy.syncBtn}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[#F2FBF3] border border-[#E5F5E7] rounded-2xl p-3.5 text-center">
                  <span className="block text-xl font-extrabold text-[#1E4D24]">{stats.totalScans}</span>
                  <span className="text-[10px] font-bold text-[#558B59] uppercase">{copy.totalScans}</span>
                </div>
                <div className="bg-[#E1F5FE]/70 border border-[#B3E5FC] rounded-2xl p-3.5 text-center">
                  <span className="block text-base font-extrabold text-[#0277BD]">{formatGHS(stats.todaySales)}</span>
                  <span className="text-[10px] font-bold text-[#0277BD] uppercase">{copy.todaySales}</span>
                </div>
                <div className="bg-white border border-[#E5F5E7] rounded-2xl p-3.5 text-center">
                  <span className="block text-base font-extrabold text-[#E65100]">{formatGHS(stats.totalDebts)}</span>
                  <span className="text-[10px] font-bold text-[#558B59] uppercase">{copy.debtsOwed}</span>
                </div>
                <div className="bg-[#E8F5E9] border border-[#C8E6C9] rounded-2xl p-3.5 text-center">
                  <span
                    className={`block text-base font-extrabold ${
                      stats.netProfit >= 0 ? 'text-[#2E7D32]' : 'text-[#C62828]'
                    }`}
                  >
                    {formatGHS(stats.netProfit)}
                  </span>
                  <span className="text-[10px] font-bold text-[#2E7D32] uppercase">{copy.profit}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#558B59]">{copy.savedRecords}</h3>
                {scanHistory.length === 0 && aiLogs.length === 0 ? (
                  <div className="bg-[#F2FBF3] rounded-2xl p-6 text-center text-xs text-[#558B59]">{copy.noRecords}</div>
                ) : (
                  <div className="space-y-2">
                    {scanHistory.map((s, idx) => (
                      <div
                        key={s.id || `scan-${idx}`}
                        className="bg-white border border-[#E5F5E7] rounded-2xl p-3.5 flex items-center justify-between gap-2 shadow-sm"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E4D24] truncate">
                            {s.crop}: {s.disease}
                          </p>
                          <p className="text-[10px] text-[#558B59]">{s.time}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-extrabold text-[#0277BD] bg-[#E1F5FE] px-2.5 py-0.5 rounded-full">
                            {s.confidence}
                          </span>
                          <button
                            type="button"
                            onClick={() => setScanHistory((prev) => prev.filter((_, i) => i !== idx))}
                            aria-label="Delete"
                            className="text-sm font-bold text-[#C62828]"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                    {aiLogs.map((l) => (
                      <div
                        key={l.id}
                        className="bg-white border border-[#E5F5E7] rounded-2xl p-3.5 flex items-center justify-between gap-2 shadow-sm"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E4D24] truncate">{l.title}</p>
                          <p className="text-[10px] text-[#558B59]">
                            {catBadge(l.category).label} • {l.time}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDeleteAiLog(l.id)}
                            aria-label="Delete"
                            className="text-sm font-bold text-[#C62828]"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ========================================== */}
          {/* TAB 5: SETTINGS                            */}
          {/* ========================================== */}
          {activeTab === 'settings' && (
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#1E4D24]">{copy.settingsTitle}</h2>
                <p className="text-xs text-[#558B59]">{copy.settingsSub}</p>
              </div>

              <div className="bg-[#F2FBF3] border border-[#D8F0DB] rounded-[26px] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E7D32]">{copy.profileTitle}</h3>
                  <button
                    type="button"
                    onClick={() => {
                      if (isEditingProfile) showToast('Profile saved');
                      setIsEditingProfile(!isEditingProfile);
                    }}
                    className="text-xs font-bold text-[#0277BD] bg-[#E1F5FE] px-3 py-1 rounded-full"
                  >
                    {isEditingProfile ? copy.save : copy.edit}
                  </button>
                </div>

                {!isEditingProfile ? (
                  profile.name || profile.location || profile.farmSize || profile.crops ? (
                    <div className="space-y-1">
                      {profile.name && <p className="text-sm font-extrabold text-[#1E4D24]">{profile.name}</p>}
                      {(profile.location || profile.farmSize) && (
                        <p className="text-xs text-[#558B59]">
                          {[profile.location, profile.farmSize].filter(Boolean).join(' • ')}
                        </p>
                      )}
                      {profile.crops && <p className="text-xs font-semibold text-[#1E4D24]">{profile.crops}</p>}
                    </div>
                  ) : (
                    <p className="text-xs text-[#558B59]">{copy.noProfile}</p>
                  )
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8] bg-white"
                      placeholder="Your name"
                    />
                    <input
                      type="text"
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8] bg-white"
                      placeholder="Town or region"
                    />
                    <input
                      type="text"
                      value={profile.farmSize}
                      onChange={(e) => setProfile({ ...profile, farmSize: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8] bg-white"
                      placeholder="Farm size (acres)"
                    />
                    <input
                      type="text"
                      value={profile.crops}
                      onChange={(e) => setProfile({ ...profile, crops: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8] bg-white"
                      placeholder="Crops you grow"
                    />
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#E5F5E7] rounded-[26px] p-4 space-y-3.5 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E7D32]">{copy.langVoice}</h3>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1E4D24]">{copy.primaryLang}</span>
                  <div className="flex gap-1.5">
                    {['en', 'tw'].map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          stopSpeaking();
                          setLang(code);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold ${
                          lang === code ? 'bg-[#29B6F6] text-white' : 'bg-[#F2FBF3] text-[#1E4D24]'
                        }`}
                      >
                        {code === 'en' ? 'English' : 'Twi'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1E4D24]">{copy.naturalVoice}</span>
                  <button
                    type="button"
                    onClick={() => setUseNaturalVoice(!useNaturalVoice)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                      useNaturalVoice ? 'bg-[#29B6F6]' : 'bg-[#D5EED8]'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        useNaturalVoice ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1E4D24]">{copy.autoRead}</span>
                  <button
                    type="button"
                    onClick={() => setAutoReadAloud(!autoReadAloud)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                      autoReadAloud ? 'bg-[#66BB6A]' : 'bg-[#D5EED8]'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        autoReadAloud ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1E4D24]">{copy.speechSpeed}</span>
                  <div className="flex gap-1">
                    {['0.8x', '1.0x', '1.2x'].map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setSpeechSpeed(spd)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          speechSpeed === spd
                            ? 'bg-[#E1F5FE] text-[#0277BD] border border-[#B3E5FC]'
                            : 'bg-[#F2FBF3] text-[#558B59]'
                        }`}
                      >
                        {spd}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#E5F5E7] rounded-[26px] p-4 space-y-3.5 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E7D32]">{copy.farmSync}</h3>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1E4D24]">{copy.goalLabel}</span>
                  <input
                    type="number"
                    min="1"
                    value={harvestGoal}
                    onChange={(e) => setHarvestGoal(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-20 px-2.5 py-1 text-xs font-bold text-center rounded-full border border-[#B3E5FC] bg-[#E1F5FE] text-[#0277BD]"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1E4D24]">{copy.defaultCity}</span>
                  <select
                    value={GHANA_CITIES[weatherCity] ? weatherCity : 'Accra'}
                    onChange={(e) => {
                      const city = e.target.value;
                      setWeatherCoords(null);
                      setWeatherCity(city);
                    }}
                    className="bg-[#E1F5FE] border border-[#B3E5FC] text-[#0277BD] text-xs font-bold rounded-full px-3 py-1"
                  >
                    {Object.keys(GHANA_CITIES).map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1E4D24]">{copy.offlineMode}</span>
                  <button
                    type="button"
                    onClick={() => setOfflineDataMode(!offlineDataMode)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                      offlineDataMode ? 'bg-[#29B6F6]' : 'bg-[#D5EED8]'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        offlineDataMode ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowClearModal(true)}
                  className="w-full py-2.5 rounded-full bg-[#F2FBF3] border border-[#D8F0DB] text-xs font-bold text-[#C62828]"
                >
                  {copy.clearData}
                </button>
              </div>

              <div className="bg-[#F2FBF3] rounded-[24px] p-4 text-[11px] text-[#558B59] space-y-1">
                <p>
                  API Key (.env):{' '}
                  <strong className={HAS_API_KEY ? 'text-[#2E7D32]' : 'text-[#C62828]'}>
                    {HAS_API_KEY ? 'Connected' : 'Missing VITE_GEMINI_API_KEY'}
                  </strong>
                </p>
                <p>AI Model: {GEMINI_MODEL}</p>
                <p>Voice Model: {GEMINI_TTS_MODEL}</p>
              </div>
            </section>
          )}
        </main>

        {/* Bottom Navigation Bar (Clean Light-Green / Light-Blue Pill Style) */}
        <nav className="safe-bottom absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[#EDF7EE] px-2 pt-2 flex items-center justify-around z-30">
          {[
            {
              id: 'scan',
              label: copy.tabs.scan,
              icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
              ),
            },
            {
              id: 'ai',
              label: copy.tabs.ai,
              icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.8 4.8L18.5 9.5l-4.7 1.7L12 16l-1.8-4.8L5.5 9.5l4.7-1.7L12 3z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
                </svg>
              ),
            },
            {
              id: 'farmers',
              label: copy.tabs.farmers,
              icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                </svg>
              ),
            },
            {
              id: 'history',
              label: copy.tabs.history,
              icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
            },
            {
              id: 'settings',
              label: copy.tabs.settings,
              icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              ),
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`flex flex-col items-center justify-center flex-1 py-1.5 rounded-2xl transition-all ${
                  isActive ? 'bg-[#E1F5FE] text-[#0277BD]' : 'text-[#558B59] hover:bg-[#F2FBF3]'
                }`}
              >
                {tab.icon}
                <span className="text-[10px] font-bold mt-0.5">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* MODAL: Log Harvest */}
        {showHarvestModal && (
          <div className="absolute inset-0 bg-[#1E4D24]/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form
              onSubmit={handleLogHarvest}
              className="bg-white rounded-[28px] p-5 w-full max-w-xs space-y-3 shadow-2xl border border-[#E5F5E7]"
            >
              <h3 className="text-base font-extrabold text-[#1E4D24]">{copy.logHarvest}</h3>
              <select
                value={harvestCrop}
                onChange={(e) => setHarvestCrop(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8] bg-[#F2FBF3]"
              >
                {CROP_OPTIONS.map((crop) => (
                  <option key={crop}>{crop}</option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                required
                value={harvestQty}
                onChange={(e) => setHarvestQty(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8]"
                placeholder="Number of bags"
              />
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={harvestPrice}
                onChange={(e) => setHarvestPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8]"
                placeholder="Price per bag (GHS)"
              />
              {harvestQty && harvestPrice && (
                <p className="text-xs font-bold text-[#0277BD] text-right">
                  {formatGHS((parseInt(harvestQty, 10) || 0) * (parseFloat(harvestPrice) || 0))}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowHarvestModal(false)}
                  className="flex-1 py-2.5 rounded-full text-xs font-bold bg-[#F2FBF3] text-[#2E7D32]"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-full text-xs font-bold bg-[#66BB6A] text-white">
                  {copy.save}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MODAL: Log Expense */}
        {showExpenseModal && (
          <div className="absolute inset-0 bg-[#1E4D24]/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form
              onSubmit={handleLogExpense}
              className="bg-white rounded-[28px] p-5 w-full max-w-xs space-y-3 shadow-2xl border border-[#E5F5E7]"
            >
              <h3 className="text-base font-extrabold text-[#1E4D24]">{copy.logExpense}</h3>
              <input
                type="text"
                required
                value={expenseItem}
                onChange={(e) => setExpenseItem(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8]"
                placeholder="Expense description"
              />
              <select
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8] bg-[#F2FBF3]"
              >
                <option>Fertilizer / Inputs</option>
                <option>Seeds / Seedlings</option>
                <option>Labor</option>
                <option>Transport</option>
                <option>Equipment / Fuel</option>
                <option>Other</option>
              </select>
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8]"
                placeholder="Amount (GHS)"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="flex-1 py-2.5 rounded-full text-xs font-bold bg-[#F2FBF3] text-[#2E7D32]"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-full text-xs font-bold bg-[#29B6F6] text-white">
                  {copy.save}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MODAL: Report Outbreak */}
        {showOutbreakModal && (
          <div className="absolute inset-0 bg-[#1E4D24]/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form
              onSubmit={handleReportOutbreak}
              className="bg-white rounded-[28px] p-5 w-full max-w-xs space-y-3 shadow-2xl border border-[#E5F5E7]"
            >
              <h3 className="text-base font-extrabold text-[#1E4D24]">{copy.reportAlert}</h3>
              <input
                type="text"
                required
                value={outbreakCrop}
                onChange={(e) => setOutbreakCrop(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8]"
                placeholder="Crop name"
              />
              <input
                type="text"
                required
                value={outbreakDisease}
                onChange={(e) => setOutbreakDisease(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8]"
                placeholder="Disease or pest"
              />
              <input
                type="text"
                required
                value={outbreakLocation}
                onChange={(e) => setOutbreakLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#D5EED8]"
                placeholder="Town or district"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowOutbreakModal(false)}
                  className="flex-1 py-2.5 rounded-full text-xs font-bold bg-[#F2FBF3] text-[#2E7D32]"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-full text-xs font-bold bg-[#29B6F6] text-white">
                  Submit
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MODAL: Confirm Clear Data */}
        {showClearModal && (
          <div className="absolute inset-0 bg-[#1E4D24]/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[28px] p-5 w-full max-w-xs space-y-3 shadow-2xl border border-[#E5F5E7] text-center">
              <h3 className="text-base font-extrabold text-[#1E4D24]">{copy.clearData}?</h3>
              <p className="text-xs text-[#558B59]">
                This removes all saved scans, AI records, harvests, expenses, and alerts from this device.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowClearModal(false)}
                  className="flex-1 py-2.5 rounded-full text-xs font-bold bg-[#F2FBF3] text-[#2E7D32]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="flex-1 py-2.5 rounded-full text-xs font-bold bg-[#C62828] text-white"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
