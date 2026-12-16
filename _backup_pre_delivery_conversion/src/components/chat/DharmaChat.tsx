import React, { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Mic, RotateCcw, Globe } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { getChatResponse } from '../../services/chatAI'
import { speak } from '../../services/ttsService'
import type { ChatMessage, VoiceLanguage } from '../../types'
import clsx from 'clsx'

const LANG_LABELS: Record<VoiceLanguage, string> = {
  tamil: 'தமிழ்',
  english: 'English',
  tanglish: 'Tanglish',
}

const QUICK_PROMPTS = [
  '10 minutes la enna cook pannalam?',
  'Onion illa. Substitute?',
  'Healthy breakfast recipe?',
  'Chicken spicy ah eppadi?',
]

export default function DharmaChat() {
  const { isChatOpen, setChatOpen, chatMessages, addChatMessage, voiceLanguage, setVoiceLanguage } = useApp()
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isChatOpen && chatMessages.length === 0) {
      const welcome: ChatMessage = {
        id: 'welcome',
        role: 'assistant',
        content: voiceLanguage === 'tamil'
          ? 'வணக்கம்! நான் Dharma AI 🤖. Recipes, tips, substitutes எல்லாவற்றிலும் உதவுவேன். என்ன கேட்கலாம்?'
          : voiceLanguage === 'tanglish'
          ? 'Vanakkam! Naan Dharma AI 🤖. Recipes, tips, substitutes - ellam help pannuven. Enna solringa?'
          : 'Hello! I am Dharma AI 🤖. Ask me anything about recipes, cooking tips, or ingredient substitutes!',
        language: voiceLanguage,
        timestamp: new Date().toISOString(),
      }
      addChatMessage(welcome)
    }
  }, [isChatOpen])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  useEffect(() => {
    if (isChatOpen) setTimeout(() => inputRef.current?.focus(), 200)
  }, [isChatOpen])

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      language: voiceLanguage,
      timestamp: new Date().toISOString(),
    }
    addChatMessage(userMsg)
    setInput('')
    setIsLoading(true)

    try {
      const response = await getChatResponse(text, voiceLanguage, chatMessages)
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.content,
        language: response.language,
        timestamp: new Date().toISOString(),
      }
      addChatMessage(aiMsg)
    } catch {
      addChatMessage({
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'மன்னிக்கவும், ஒரு நிமிடம் கழித்து மீண்டும் முயற்சி செய்யுங்கள். / Sorry, please try again.',
        language: voiceLanguage,
        timestamp: new Date().toISOString(),
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleVoiceRead = (text: string) => {
    speak({ text, language: voiceLanguage })
  }

  const cycleLang = () => {
    const langs: VoiceLanguage[] = ['tamil', 'english', 'tanglish']
    const idx = langs.indexOf(voiceLanguage)
    setVoiceLanguage(langs[(idx + 1) % langs.length])
  }

  return (
    <>
      {/* Floating Chat Button */}
      {!isChatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-5 w-14 h-14 bg-brand-orange rounded-full shadow-lg flex items-center justify-center z-50 hover:bg-brand-orange-dark hover:scale-110 transition-all animate-pulse-glow"
          title="Ask Dharma AI"
        >
          <MessageCircle size={24} className="text-white" />
        </button>
      )}

      {/* Chat Panel */}
      {isChatOpen && (
        <div className="fixed bottom-6 right-5 w-80 sm:w-96 h-[520px] bg-white rounded-2xl shadow-card-hover border border-orange-100 z-50 flex flex-col overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-brand-brown to-brand-brown-light text-white flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-orange rounded-full flex items-center justify-center text-sm">🤖</div>
              <div>
                <p className="font-bold text-sm">Dharma AI</p>
                <p className="text-xs text-orange-200">Your AI Cooking Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={cycleLang}
                className="flex items-center gap-1 px-2 py-1 bg-white/20 rounded-lg text-xs hover:bg-white/30 transition-colors"
                title="Toggle language"
              >
                <Globe size={12} />
                {LANG_LABELS[voiceLanguage]}
              </button>
              <button onClick={() => setChatOpen(false)} className="hover:opacity-75 ml-1">
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 chat-scroll bg-orange-50/30">
            {chatMessages.map(msg => (
              <div
                key={msg.id}
                className={clsx(
                  'flex',
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={clsx(
                    'max-w-[82%] rounded-2xl px-3 py-2.5 text-sm leading-relaxed',
                    msg.role === 'user'
                      ? 'bg-brand-orange text-white rounded-br-sm'
                      : 'bg-white text-brand-brown shadow-sm rounded-bl-sm'
                  )}
                >
                  {msg.content}
                  {msg.role === 'assistant' && (
                    <button
                      onClick={() => handleVoiceRead(msg.content)}
                      className="ml-2 text-brand-orange/60 hover:text-brand-orange inline-flex items-center"
                      title="Listen"
                    >
                      🔊
                    </button>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map(i => (
                      <div
                        key={i}
                        className="w-2 h-2 bg-brand-orange rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 flex gap-1.5 overflow-x-auto scrollbar-hide flex-shrink-0 border-t border-orange-100">
            {QUICK_PROMPTS.map(p => (
              <button
                key={p}
                onClick={() => sendMessage(p)}
                className="flex-shrink-0 px-2.5 py-1 bg-orange-50 text-brand-brown text-xs rounded-full hover:bg-orange-100 transition-colors whitespace-nowrap"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="px-3 pb-3 pt-2 flex-shrink-0">
            <div className="flex items-center gap-2 bg-orange-50 rounded-xl px-3 py-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
                placeholder="Ask Dharma anything..."
                className="flex-1 bg-transparent text-sm text-brand-brown placeholder-orange-300 outline-none"
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading}
                className="w-8 h-8 bg-brand-orange rounded-lg flex items-center justify-center disabled:opacity-40 hover:bg-brand-orange-dark transition-colors"
              >
                <Send size={14} className="text-white" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
