import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Play, Pause, SkipForward, SkipBack, RotateCcw,
  Volume2, VolumeX, Timer, Mic, Settings, Zap, AlertTriangle
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import {
  speak, stopSpeaking, pauseSpeaking, resumeSpeaking,
  getWelcomeScript, getStepScript, getCompletionScript, initVoices,
  getTamilVoices, isGoogleTTSEnabled,
} from '../../services/ttsService'
import type { VoiceLanguage } from '../../types'
import { MOCK_RECIPES } from '../../services/recipeAI'
import clsx from 'clsx'

const LANG_OPTIONS: { value: VoiceLanguage; label: string; flag: string }[] = [
  { value: 'tamil',    label: 'தமிழ்',   flag: '🇮🇳' },
  { value: 'english',  label: 'English',  flag: '🇬🇧' },
  { value: 'tanglish', label: 'Tanglish', flag: '🇮🇳' },
]

export default function VoiceChef() {
  const {
    currentRecipe, setCurrentRecipe,
    currentStep, setCurrentStep,
    voiceLanguage, setVoiceLanguage,
  } = useApp()
  const navigate = useNavigate()

  const recipe = currentRecipe || MOCK_RECIPES[0]

  const [playing, setPlaying]           = useState(false)
  const [paused, setPaused]             = useState(false)
  const [muted, setMuted]               = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [tamilVoices, setTamilVoices]   = useState<SpeechSynthesisVoice[]>([])
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('')
  const [speakRate, setSpeakRate]       = useState(0.88)
  const [stepTimer, setStepTimer]       = useState<number | null>(null)
  const [timerRemaining, setTimerRemaining] = useState<number | null>(null)
  const [timerRunning, setTimerRunning] = useState(false)
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const googleEnabled = isGoogleTTSEnabled()

  useEffect(() => {
    initVoices().then(voices => {
      const tamil = voices.filter(v => v.lang === 'ta-IN' || v.lang.startsWith('ta'))
      setTamilVoices(tamil)
      // Auto-select Google Neural voice if available
      const best =
        tamil.find(v => v.name.toLowerCase().includes('google') && v.name.toLowerCase().includes('neural')) ||
        tamil.find(v => v.name.toLowerCase().includes('google')) ||
        tamil.find(v => v.localService) ||
        tamil[0]
      if (best) setSelectedVoiceName(best.name)
    })
    return () => { stopSpeaking(); clearTimerInterval() }
  }, [])

  const clearTimerInterval = () => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
  }

  const speakStep = useCallback(async (stepIndex: number, lang: VoiceLanguage) => {
    if (muted) return
    const step = recipe.steps[stepIndex]
    if (!step) return
    const text = lang === 'tamil' ? step.instructionTamil : step.instruction
    const full = getStepScript(text, step.stepNumber, lang)
    setPlaying(true)
    setPaused(false)
    try {
      await speak({ text: full, language: lang, rate: speakRate })
    } finally {
      setPlaying(false)
    }
  }, [recipe, muted, speakRate])

  const playCurrentStep = useCallback(() => {
    speakStep(currentStep, voiceLanguage)
    const step = recipe.steps[currentStep]
    if (step?.timer) {
      setStepTimer(step.timer)
      setTimerRemaining(step.timer)
    } else {
      setStepTimer(null)
      setTimerRemaining(null)
    }
  }, [currentStep, voiceLanguage, speakStep, recipe])

  const handlePlay = async () => {
    if (paused) {
      resumeSpeaking()
      setPlaying(true)
      setPaused(false)
      return
    }
    if (currentStep === 0 && !playing) {
      await speak({ text: getWelcomeScript(recipe.name, voiceLanguage), language: voiceLanguage, rate: speakRate })
    }
    playCurrentStep()
  }

  const handlePause = () => {
    pauseSpeaking()
    setPlaying(false)
    setPaused(true)
    clearTimerInterval()
    setTimerRunning(false)
  }

  const handleNext = () => {
    stopSpeaking()
    setPlaying(false)
    setPaused(false)
    clearTimerInterval()
    setTimerRunning(false)
    if (currentStep < recipe.steps.length - 1) {
      const next = currentStep + 1
      setCurrentStep(next)
      setTimeout(() => speakStep(next, voiceLanguage), 300)
    } else {
      speak({ text: getCompletionScript(recipe.name, voiceLanguage), language: voiceLanguage })
    }
  }

  const handlePrev = () => {
    stopSpeaking()
    setPlaying(false)
    setPaused(false)
    if (currentStep > 0) {
      const prev = currentStep - 1
      setCurrentStep(prev)
      setTimeout(() => speakStep(prev, voiceLanguage), 300)
    }
  }

  const handleRepeat = () => {
    stopSpeaking()
    setPlaying(false)
    setTimeout(() => speakStep(currentStep, voiceLanguage), 200)
  }

  const handleLangChange = (lang: VoiceLanguage) => {
    stopSpeaking()
    setVoiceLanguage(lang)
    setPlaying(false)
    setPaused(false)
  }

  const testVoice = () => {
    const text = voiceLanguage === 'tamil'
      ? 'வணக்கம்! நான் Dharma Chef Voice Assistant. இது ஒரு சோதனை.'
      : voiceLanguage === 'tanglish'
      ? 'Vanakkam! Naan Dharma Chef. Idu oru test.'
      : 'Hello! I am Dharma Chef Voice Assistant. This is a test.'
    speak({ text, language: voiceLanguage, rate: speakRate })
  }

  const startStepTimer = () => {
    if (!stepTimer) return
    setTimerRemaining(stepTimer)
    setTimerRunning(true)
    timerRef.current = setInterval(() => {
      setTimerRemaining(prev => {
        if (prev === null || prev <= 1) {
          clearTimerInterval()
          setTimerRunning(false)
          speak({ text: getCompletionScript('timer', voiceLanguage), language: voiceLanguage })
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  const progress = recipe.steps.length > 0 ? ((currentStep + 1) / recipe.steps.length) * 100 : 0
  const currentStepData = recipe.steps[currentStep]

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">

      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-brand-orange px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Mic size={16} /> Dharma Voice Chef
        </div>
        <h1 className="section-title">🎙️ Voice Cooking Assistant</h1>
        <p className="section-subtitle">Step-by-step cooking in your preferred language</p>
      </div>

      {/* Google TTS banner */}
      {!googleEnabled && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-sm">
          <AlertTriangle size={18} className="text-amber-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-amber-800">Using browser voice (may sound robotic)</p>
            <p className="text-amber-700 mt-0.5">
              Add <code className="bg-amber-100 px-1 rounded">VITE_GOOGLE_TTS_API_KEY</code> to your{' '}
              <code className="bg-amber-100 px-1 rounded">.env</code> file for natural-sounding
              Tamil Neural voices via Google Cloud TTS.
            </p>
          </div>
          <a
            href="https://console.cloud.google.com/apis/library/texttospeech.googleapis.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 flex items-center gap-1 bg-amber-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-amber-600 transition-colors"
          >
            <Zap size={12} /> Get Key
          </a>
        </div>
      )}

      {googleEnabled && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-2xl p-3 mb-6 text-sm">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-green-700 font-medium">Google Neural TTS active — natural Tamil voice enabled ✓</span>
        </div>
      )}

      {/* Language Toggle */}
      <div className="flex justify-center gap-2 mb-6">
        {LANG_OPTIONS.map(({ value, label, flag }) => (
          <button
            key={value}
            onClick={() => handleLangChange(value)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all',
              voiceLanguage === value
                ? 'bg-brand-orange text-white shadow-md'
                : 'bg-white text-brand-brown border border-orange-200 hover:border-brand-orange'
            )}
          >
            {flag} {label}
          </button>
        ))}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={clsx(
            'px-3 py-2.5 rounded-xl border transition-all',
            showSettings
              ? 'bg-brand-orange text-white border-brand-orange'
              : 'bg-white text-brand-brown border-orange-200 hover:border-brand-orange'
          )}
          title="Voice Settings"
        >
          <Settings size={16} />
        </button>
      </div>

      {/* Voice Settings Panel */}
      {showSettings && (
        <div className="card p-5 mb-6 animate-slide-up">
          <h3 className="font-bold text-brand-brown mb-4 flex items-center gap-2">
            <Settings size={16} className="text-brand-orange" /> Voice Settings
          </h3>
          <div className="space-y-4">

            {/* Browser voice selector (only when Google TTS is off) */}
            {!googleEnabled && voiceLanguage === 'tamil' && (
              <div>
                <label className="block text-sm font-semibold text-brand-brown mb-2">
                  Tamil Voice
                  {tamilVoices.length === 0 && (
                    <span className="ml-2 text-red-400 font-normal text-xs">
                      — No Tamil voices found. Install Google Tamil on your device.
                    </span>
                  )}
                </label>
                {tamilVoices.length > 0 ? (
                  <select
                    value={selectedVoiceName}
                    onChange={e => setSelectedVoiceName(e.target.value)}
                    className="input-field text-sm"
                  >
                    {tamilVoices.map(v => (
                      <option key={v.name} value={v.name}>
                        {v.name} {v.localService ? '(Local)' : '(Online)'}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                    No Tamil voices installed in your browser. Try Chrome on Android/Windows for built-in Tamil support,
                    or add a Google TTS API key for best quality.
                  </div>
                )}
              </div>
            )}

            {/* Speaking rate */}
            <div>
              <label className="block text-sm font-semibold text-brand-brown mb-2">
                Speaking Speed: <span className="text-brand-orange">{speakRate.toFixed(2)}x</span>
                {speakRate < 0.85 && <span className="ml-2 text-xs text-green-600">Slower — easier to follow</span>}
                {speakRate > 1.0  && <span className="ml-2 text-xs text-orange-500">Faster</span>}
              </label>
              <input
                type="range"
                min={0.5}
                max={1.5}
                step={0.05}
                value={speakRate}
                onChange={e => setSpeakRate(Number(e.target.value))}
                className="w-full accent-brand-orange"
              />
              <div className="flex justify-between text-xs text-brand-brown-light mt-1">
                <span>0.5x (Slow)</span><span>1.0x (Normal)</span><span>1.5x (Fast)</span>
              </div>
            </div>

            {/* Test button */}
            <button onClick={testVoice} className="btn-secondary w-full py-2.5 text-sm">
              🔊 Test Voice — "{voiceLanguage === 'tamil' ? 'வணக்கம்!' : 'Hello!'}"
            </button>
          </div>
        </div>
      )}

      {/* Recipe Selector */}
      <div className="card p-4 mb-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0">
          {recipe.image ? (
            <img src={recipe.image} alt={recipe.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-orange-200 flex items-center justify-center text-2xl">🍛</div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-brand-brown truncate">{recipe.name}</h3>
          {recipe.nameTamil && <p className="text-xs text-brand-brown-light">{recipe.nameTamil}</p>}
          <p className="text-xs text-brand-brown-light mt-0.5">
            {recipe.steps.length} steps • {recipe.prepTime + recipe.cookTime} min
          </p>
        </div>
        <button
          onClick={() => navigate('/recipes')}
          className="flex-shrink-0 text-xs text-brand-orange font-medium hover:underline"
        >
          Change →
        </button>
      </div>

      {/* Main Voice Player */}
      <div className="card overflow-hidden mb-6">
        {/* Progress bar */}
        <div className="h-2 bg-orange-100">
          <div
            className="h-full bg-gradient-to-r from-brand-orange to-brand-gold transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Voice Wave Visualizer */}
        <div className="bg-gradient-to-br from-brand-brown to-brand-brown-light px-6 py-8">
          <div className="flex items-center justify-center gap-1.5 h-16 mb-3">
            {Array.from({ length: 15 }).map((_, i) => (
              <div
                key={i}
                className={clsx('w-2 rounded-full transition-all duration-300', playing ? 'bg-brand-orange' : 'bg-white/20')}
                style={{
                  height: playing ? `${10 + Math.abs(Math.sin(i * 0.65)) * 30}px` : '6px',
                  animation: playing ? `voiceWave ${0.6 + (i % 3) * 0.2}s ease-in-out infinite` : 'none',
                  animationDelay: playing ? `${i * 0.07}s` : '0s',
                }}
              />
            ))}
          </div>
          <p className="text-center text-sm font-medium">
            {playing
              ? <span className="text-brand-orange">🎙️ Speaking…</span>
              : paused
              ? <span className="text-orange-300">⏸ Paused</span>
              : <span className="text-orange-400">Press ▶ to start cooking</span>
            }
          </p>
          {/* Step counter */}
          <p className="text-center text-orange-300 text-xs mt-1">
            Step {currentStep + 1} / {recipe.steps.length}
          </p>
        </div>

        {/* Current Step Card */}
        <div className="p-6">
          {currentStepData ? (
            <>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-orange bg-orange-100 px-3 py-1 rounded-full">
                  Step {currentStepData.stepNumber}
                </span>
                {currentStepData.timer && (
                  <span className="text-xs text-brand-brown-light bg-orange-50 px-3 py-1 rounded-full flex items-center gap-1">
                    <Timer size={12} /> {fmt(currentStepData.timer)}
                  </span>
                )}
              </div>

              <p className="text-brand-brown text-base font-medium leading-relaxed mb-3">
                {currentStepData.instruction}
              </p>

              {/* Tamil text */}
              {(voiceLanguage === 'tamil' || voiceLanguage === 'tanglish') && (
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 rounded-xl px-4 py-3 mb-3">
                  <p className="text-brand-orange text-sm leading-relaxed">
                    🗣 "{currentStepData.instructionTamil}"
                  </p>
                </div>
              )}

              {currentStepData.tip && (
                <p className="text-sm text-yellow-700 bg-yellow-50 border border-yellow-200 px-4 py-2 rounded-xl">
                  💡 {currentStepData.tip}
                </p>
              )}
            </>
          ) : (
            <div className="text-center py-6">
              <div className="text-5xl mb-3">🎉</div>
              <p className="font-display font-bold text-brand-brown text-xl mb-1">Recipe Complete!</p>
              <p className="text-brand-brown-light text-sm">
                {voiceLanguage === 'tamil' ? 'வாழ்த்துகள்! சுவையாக சாப்பிடுங்கள்!' : 'Enjoy your delicious meal!'}
              </p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="px-6 pb-6 border-t border-orange-50 pt-4">
          {/* Main buttons */}
          <div className="flex items-center justify-center gap-4 mb-4">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              title="Previous step"
              className="w-12 h-12 bg-orange-100 text-brand-orange rounded-full flex items-center justify-center hover:bg-orange-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <SkipBack size={20} />
            </button>

            <button
              onClick={playing && !paused ? handlePause : handlePlay}
              className="w-16 h-16 bg-brand-orange text-white rounded-full flex items-center justify-center shadow-lg hover:bg-brand-orange-dark hover:scale-105 active:scale-95 transition-all"
            >
              {playing && !paused ? <Pause size={26} /> : <Play size={26} className="ml-1" />}
            </button>

            <button
              onClick={handleNext}
              title="Next step"
              className="w-12 h-12 bg-orange-100 text-brand-orange rounded-full flex items-center justify-center hover:bg-orange-200 transition-all"
            >
              <SkipForward size={20} />
            </button>
          </div>

          {/* Secondary buttons */}
          <div className="flex items-center justify-center flex-wrap gap-2">
            <button onClick={handleRepeat} className="flex items-center gap-1.5 px-3 py-2 bg-orange-50 text-brand-brown text-sm rounded-xl hover:bg-orange-100 transition-colors">
              <RotateCcw size={14} /> Repeat
            </button>
            {stepTimer && (
              <button
                onClick={startStepTimer}
                disabled={timerRunning}
                className="flex items-center gap-1.5 px-3 py-2 bg-orange-50 text-brand-brown text-sm rounded-xl hover:bg-orange-100 transition-colors disabled:opacity-50"
              >
                <Timer size={14} />
                {timerRunning && timerRemaining !== null ? fmt(timerRemaining) : 'Start Timer'}
              </button>
            )}
            <button
              onClick={() => setMuted(!muted)}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-2 text-sm rounded-xl transition-colors',
                muted ? 'bg-red-100 text-red-600' : 'bg-orange-50 text-brand-brown hover:bg-orange-100'
              )}
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              {muted ? 'Unmuted' : 'Mute'}
            </button>
            <button
              onClick={testVoice}
              className="flex items-center gap-1.5 px-3 py-2 bg-orange-50 text-brand-brown text-sm rounded-xl hover:bg-orange-100 transition-colors"
            >
              🔊 Test
            </button>
          </div>
        </div>
      </div>

      {/* All Steps */}
      <div className="card p-6">
        <h3 className="font-display font-bold text-brand-brown mb-4">All Steps</h3>
        <div className="space-y-2">
          {recipe.steps.map((step, i) => (
            <button
              key={step.stepNumber}
              onClick={() => {
                stopSpeaking()
                setCurrentStep(i)
                setPlaying(false)
                setPaused(false)
              }}
              className={clsx(
                'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all',
                i === currentStep ? 'bg-brand-orange text-white shadow-sm'
                  : i < currentStep ? 'bg-green-50 text-green-700'
                  : 'bg-orange-50 text-brand-brown hover:bg-orange-100'
              )}
            >
              <div className={clsx(
                'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',
                i === currentStep ? 'bg-white text-brand-orange'
                  : i < currentStep ? 'bg-green-500 text-white'
                  : 'bg-white text-brand-brown'
              )}>
                {i < currentStep ? '✓' : step.stepNumber}
              </div>
              <p className="text-sm line-clamp-2 flex-1 leading-relaxed">{step.instruction}</p>
              {step.timer && (
                <span className={clsx('text-xs flex-shrink-0', i === currentStep ? 'text-orange-200' : 'text-brand-orange')}>
                  {fmt(step.timer)}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
