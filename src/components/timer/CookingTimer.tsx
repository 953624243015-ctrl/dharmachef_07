import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Play, Pause, RotateCcw, X, Timer, Plus, Minus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { speak, getTimerCompleteScript } from '../../services/ttsService'
import clsx from 'clsx'

interface TimerState {
  label: string
  totalSeconds: number
  remaining: number
  running: boolean
}

const DEFAULT_TIMERS = [
  { label: 'Onion Frying', seconds: 180 },
  { label: 'Boil Eggs', seconds: 480 },
  { label: 'Simmer Curry', seconds: 600 },
  { label: 'Rice Cooking', seconds: 1200 },
]

export default function CookingTimer() {
  const { voiceLanguage } = useApp()
  const [isOpen, setIsOpen] = useState(false)
  const [timer, setTimer] = useState<TimerState>({
    label: 'Cooking Timer',
    totalSeconds: 120,
    remaining: 120,
    running: false,
  })
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  useEffect(() => {
    if (timer.running && timer.remaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimer(t => {
          if (t.remaining <= 1) {
            clearTimer()
            // Announce completion
            speak({ text: getTimerCompleteScript(voiceLanguage), language: voiceLanguage })
            return { ...t, remaining: 0, running: false }
          }
          return { ...t, remaining: t.remaining - 1 }
        })
      }, 1000)
    }
    return clearTimer
  }, [timer.running, voiceLanguage, clearTimer])

  const togglePlay = () => {
    if (timer.remaining === 0) return
    setTimer(t => ({ ...t, running: !t.running }))
  }

  const reset = () => {
    clearTimer()
    setTimer(t => ({ ...t, remaining: t.totalSeconds, running: false }))
  }

  const adjustTime = (delta: number) => {
    if (timer.running) return
    setTimer(t => {
      const newTotal = Math.max(10, t.totalSeconds + delta)
      return { ...t, totalSeconds: newTotal, remaining: newTotal }
    })
  }

  const applyPreset = (label: string, seconds: number) => {
    clearTimer()
    setTimer({ label, totalSeconds: seconds, remaining: seconds, running: false })
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const progress = timer.totalSeconds > 0
    ? ((timer.totalSeconds - timer.remaining) / timer.totalSeconds) * 100
    : 0

  return (
    <>
      {/* Floating Timer Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={clsx(
          'fixed bottom-24 right-5 w-12 h-12 rounded-full shadow-lg flex items-center justify-center z-40 transition-all duration-300',
          'bg-white border-2 border-brand-orange text-brand-orange hover:bg-brand-orange hover:text-white',
          isOpen && 'hidden'
        )}
        title="Cooking Timer"
      >
        <Timer size={20} />
      </button>

      {/* Timer Panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-5 w-72 bg-white rounded-2xl shadow-card-hover border border-orange-100 z-40 overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-brand-orange to-brand-gold text-white">
            <div className="flex items-center gap-2">
              <Timer size={18} />
              <span className="font-semibold text-sm">Cooking Timer</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:opacity-75">
              <X size={18} />
            </button>
          </div>

          <div className="p-4">
            {/* Label */}
            <p className="text-center text-sm font-medium text-brand-brown-light mb-3">{timer.label}</p>

            {/* Circular progress */}
            <div className="flex items-center justify-center mb-4">
              <div className="relative w-28 h-28">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="44" fill="none" stroke="#FEE2C5" strokeWidth="8" />
                  <circle
                    cx="50" cy="50" r="44" fill="none"
                    stroke={timer.remaining === 0 ? '#16A34A' : '#E8580A'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 44}`}
                    strokeDashoffset={`${2 * Math.PI * 44 * (1 - progress / 100)}`}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={clsx(
                    'text-2xl font-bold tabular-nums',
                    timer.remaining === 0 ? 'text-green-600' : 'text-brand-brown'
                  )}>
                    {timer.remaining === 0 ? '✓' : formatTime(timer.remaining)}
                  </span>
                </div>
              </div>
            </div>

            {/* Adjust time */}
            {!timer.running && (
              <div className="flex items-center justify-center gap-3 mb-4">
                <button onClick={() => adjustTime(-30)} className="w-8 h-8 rounded-full border border-orange-200 flex items-center justify-center text-brand-brown hover:bg-orange-50">
                  <Minus size={14} />
                </button>
                <span className="text-xs text-brand-brown-light">Adjust 30s</span>
                <button onClick={() => adjustTime(30)} className="w-8 h-8 rounded-full border border-orange-200 flex items-center justify-center text-brand-brown hover:bg-orange-50">
                  <Plus size={14} />
                </button>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <button
                onClick={reset}
                className="w-10 h-10 rounded-full bg-orange-100 text-brand-orange flex items-center justify-center hover:bg-orange-200 transition-colors"
              >
                <RotateCcw size={16} />
              </button>
              <button
                onClick={togglePlay}
                disabled={timer.remaining === 0}
                className={clsx(
                  'w-14 h-14 rounded-full flex items-center justify-center shadow-md transition-all',
                  timer.remaining === 0
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-brand-orange text-white hover:bg-brand-orange-dark hover:scale-105'
                )}
              >
                {timer.running ? <Pause size={22} /> : <Play size={22} className="ml-1" />}
              </button>
              <div className="w-10 h-10" /> {/* spacer */}
            </div>

            {/* Presets */}
            <div>
              <p className="text-xs text-brand-brown-light mb-2 font-medium">Quick Presets</p>
              <div className="grid grid-cols-2 gap-1.5">
                {DEFAULT_TIMERS.map(({ label, seconds }) => (
                  <button
                    key={label}
                    onClick={() => applyPreset(label, seconds)}
                    className="px-2 py-1.5 bg-orange-50 rounded-lg text-xs text-brand-brown hover:bg-orange-100 transition-colors text-left truncate"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
