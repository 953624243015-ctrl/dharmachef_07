/**
 * Text-to-Speech Service
 * Primary:  Google Cloud TTS (Neural2 / WaveNet Tamil voices) — best quality
 * Fallback: Browser Web Speech API
 *
 * To enable Google Cloud TTS:
 *   1. Get API key from https://console.cloud.google.com
 *   2. Enable "Cloud Text-to-Speech API"
 *   3. Add to .env:  VITE_GOOGLE_TTS_API_KEY=your_key
 */

import type { VoiceLanguage, TTSRequest } from '../types'

// ─── Config ──────────────────────────────────────────────────────────────────

const GOOGLE_TTS_API_KEY = import.meta.env.VITE_GOOGLE_TTS_API_KEY as string | undefined
const GOOGLE_TTS_ENDPOINT = 'https://texttospeech.googleapis.com/v1/text:synthesize'

// BCP-47 language codes
const LANG_CODE: Record<VoiceLanguage, string> = {
  tamil: 'ta-IN',
  english: 'en-IN',
  tanglish: 'en-IN',
}

// Best Google Neural2 / WaveNet voices for each language
const GOOGLE_VOICES: Record<VoiceLanguage, { name: string; ssmlGender: string }> = {
  tamil:    { name: 'ta-IN-Neural2-A', ssmlGender: 'FEMALE' }, // Natural Tamil female
  english:  { name: 'en-IN-Neural2-A', ssmlGender: 'FEMALE' }, // Natural Indian English
  tanglish: { name: 'en-IN-Neural2-D', ssmlGender: 'MALE' },
}

// Speaking rate per language (Tamil sounds better slightly slower)
const SPEAKING_RATE: Record<VoiceLanguage, number> = {
  tamil:    0.90,
  english:  1.00,
  tanglish: 0.95,
}

// ─── State ───────────────────────────────────────────────────────────────────

let currentUtterance: SpeechSynthesisUtterance | null = null
let currentAudio: HTMLAudioElement | null = null

// ─── Google Cloud TTS ─────────────────────────────────────────────────────────

async function speakWithGoogle(req: TTSRequest): Promise<void> {
  const lang = req.language
  const voice = GOOGLE_VOICES[lang]
  const langCode = LANG_CODE[lang]
  const rate = req.rate ?? SPEAKING_RATE[lang]

  const body = {
    input: { text: req.text },
    voice: {
      languageCode: langCode,
      name: voice.name,
      ssmlGender: voice.ssmlGender,
    },
    audioConfig: {
      audioEncoding: 'MP3',
      speakingRate: rate,
      pitch: req.pitch ?? 0,
      volumeGainDb: 2.0,
      effectsProfileId: ['headphone-class-device'],
    },
  }

  const response = await fetch(
    `${GOOGLE_TTS_ENDPOINT}?key=${GOOGLE_TTS_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  )

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Google TTS error: ${err}`)
  }

  const data = await response.json() as { audioContent: string }
  const audioBytes = atob(data.audioContent)
  const audioArray = new Uint8Array(audioBytes.length)
  for (let i = 0; i < audioBytes.length; i++) {
    audioArray[i] = audioBytes.charCodeAt(i)
  }

  const blob = new Blob([audioArray], { type: 'audio/mp3' })
  const url = URL.createObjectURL(blob)

  return new Promise((resolve, reject) => {
    stopSpeaking()
    currentAudio = new Audio(url)
    currentAudio.onended = () => {
      URL.revokeObjectURL(url)
      resolve()
    }
    currentAudio.onerror = () => reject(new Error('Audio playback error'))
    currentAudio.play().catch(reject)
  })
}

// ─── Browser Web Speech API (fallback) ───────────────────────────────────────

function speakWithBrowser(req: TTSRequest): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      reject(new Error('Speech Synthesis not supported'))
      return
    }

    stopSpeaking()

    const utterance = new SpeechSynthesisUtterance(req.text)
    const langCode = LANG_CODE[req.language]

    utterance.lang = langCode
    utterance.rate = req.rate ?? SPEAKING_RATE[req.language]
    utterance.pitch = req.pitch ?? 1.0
    utterance.volume = 1.0

    // Pick the best available voice — prefer Google/Microsoft neural voices
    const voices = window.speechSynthesis.getVoices()
    const preferred =
      // 1. Google Neural Tamil (Chrome on Windows/Android)
      voices.find(v => v.lang === langCode && v.name.includes('Google') && v.name.includes('Neural')) ||
      // 2. Any Google voice for the language
      voices.find(v => v.lang === langCode && v.name.includes('Google')) ||
      // 3. Microsoft neural voice
      voices.find(v => v.lang === langCode && v.name.includes('Neural')) ||
      // 4. Any local voice for the language
      voices.find(v => v.lang === langCode && v.localService) ||
      // 5. Any voice for the language
      voices.find(v => v.lang === langCode) ||
      // 6. Language prefix match (ta-IN → ta)
      voices.find(v => v.lang.startsWith(langCode.split('-')[0]))

    if (preferred) {
      utterance.voice = preferred
    }

    utterance.onend = () => resolve()
    utterance.onerror = (e) => {
      // 'interrupted' is not a real error — it happens when we cancel
      if (e.error === 'interrupted' || e.error === 'canceled') {
        resolve()
      } else {
        reject(new Error(e.error))
      }
    }

    currentUtterance = utterance

    // Chrome bug: long utterances get cut off. Split by sentence and queue.
    if (req.text.length > 200) {
      speakLongText(req.text, utterance.lang, utterance.voice, req.rate ?? SPEAKING_RATE[req.language])
        .then(resolve).catch(reject)
      return
    }

    window.speechSynthesis.speak(utterance)
  })
}

// Chrome cuts off TTS after ~200 chars — split into sentences and queue
function speakLongText(
  text: string,
  lang: string,
  voice: SpeechSynthesisVoice | null,
  rate: number
): Promise<void> {
  const sentences = text.match(/[^.!?।\n]+[.!?।\n]*/g) || [text]

  return sentences.reduce((chain, sentence) => {
    return chain.then(() => new Promise<void>((resolve, reject) => {
      const utt = new SpeechSynthesisUtterance(sentence.trim())
      utt.lang = lang
      utt.rate = rate
      utt.pitch = 1.0
      utt.volume = 1.0
      if (voice) utt.voice = voice
      utt.onend = () => resolve()
      utt.onerror = (e) => {
        if (e.error === 'interrupted' || e.error === 'canceled') resolve()
        else reject(new Error(e.error))
      }
      currentUtterance = utt
      window.speechSynthesis.speak(utt)
    }))
  }, Promise.resolve())
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Main speak function — uses Google TTS if API key is set, else browser TTS
 */
export async function speak(req: TTSRequest): Promise<void> {
  if (GOOGLE_TTS_API_KEY && GOOGLE_TTS_API_KEY.length > 10) {
    try {
      await speakWithGoogle(req)
      return
    } catch (err) {
      console.warn('Google TTS failed, falling back to browser TTS:', err)
    }
  }
  await speakWithBrowser(req)
}

export function stopSpeaking() {
  // Stop Google TTS audio
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.src = ''
    currentAudio = null
  }
  // Stop browser TTS
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    currentUtterance = null
  }
}

export function pauseSpeaking() {
  if (currentAudio) {
    currentAudio.pause()
    return
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.pause()
  }
}

export function resumeSpeaking() {
  if (currentAudio) {
    currentAudio.play()
    return
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.resume()
  }
}

export function isSpeaking(): boolean {
  if (currentAudio && !currentAudio.paused) return true
  return 'speechSynthesis' in window && window.speechSynthesis.speaking
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return []
  return window.speechSynthesis.getVoices()
}

export function getTamilVoices(): SpeechSynthesisVoice[] {
  return getAvailableVoices().filter(v =>
    v.lang === 'ta-IN' || v.lang.startsWith('ta')
  )
}

export function isGoogleTTSEnabled(): boolean {
  return !!(GOOGLE_TTS_API_KEY && GOOGLE_TTS_API_KEY.length > 10)
}

/**
 * Pre-warm voices — Chrome requires a user gesture before voices load
 */
export function initVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve([])
    const voices = window.speechSynthesis.getVoices()
    if (voices.length > 0) return resolve(voices)
    window.speechSynthesis.addEventListener(
      'voiceschanged',
      () => resolve(window.speechSynthesis.getVoices()),
      { once: true }
    )
    // Timeout fallback
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 1500)
  })
}

// ─── Tamil cooking voice scripts ─────────────────────────────────────────────

export function getWelcomeScript(recipeName: string, language: VoiceLanguage): string {
  if (language === 'tamil') {
    return `வணக்கம்! Dharma Chef-க்கு வரவேற்கிறேன். இன்று நாம் ${recipeName} செய்யப் போகிறோம். தயார் ஆகுங்கள்!`
  }
  if (language === 'tanglish') {
    return `Vanakkam! Dharma Chef-ku welcome. Inru naama ${recipeName} seiyalaam. Ready ah?`
  }
  return `Welcome to Dharma Chef! Today we are going to make ${recipeName}. Let's get started!`
}

export function getStepScript(stepText: string, stepNum: number, language: VoiceLanguage): string {
  if (language === 'tamil') {
    return `படி ${stepNum}. ${stepText}`
  }
  return `Step ${stepNum}. ${stepText}`
}

export function getTimerCompleteScript(language: VoiceLanguage): string {
  if (language === 'tamil') {
    return 'டைமர் முடிந்துவிட்டது! அடுத்த படிக்கு போகலாம்.'
  }
  if (language === 'tanglish') {
    return 'Timer mudinjuduchu! Next step-ku poalam.'
  }
  return 'Timer complete! You can move to the next step.'
}

export function getCompletionScript(recipeName: string, language: VoiceLanguage): string {
  if (language === 'tamil') {
    return `வாழ்த்துகள்! ${recipeName} தயார். சுவையாக சாப்பிடுங்கள்!`
  }
  if (language === 'tanglish') {
    return `Congratulations! ${recipeName} ready. Saiyaga saapidungal!`
  }
  return `Congratulations! Your ${recipeName} is ready. Enjoy your meal!`
}
