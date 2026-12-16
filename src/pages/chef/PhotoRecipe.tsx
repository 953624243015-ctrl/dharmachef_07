import React, { useState, useRef } from 'react'
import { Camera, Upload, X, Zap, RefreshCw, AlertTriangle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { detectIngredientsFromImage } from '../../services/visionAI'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

export default function PhotoRecipe() {
  const [image, setImage] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [detecting, setDetecting] = useState(false)
  const [detectedIngredients, setDetectedIngredients] = useState<string[] | null>(null)
  const [confidence, setConfidence] = useState<number | null>(null)
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([])
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return
    setImageFile(file)
    setDetectedIngredients(null)
    setSelectedIngredients([])
    const reader = new FileReader()
    reader.onload = e => setImage(e.target?.result as string)
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleDetect = async () => {
    if (!imageFile) return
    setDetecting(true)
    try {
      const result = await detectIngredientsFromImage(imageFile)
      setDetectedIngredients(result.detectedIngredients)
      setConfidence(result.confidence)
      setSelectedIngredients(result.detectedIngredients)
    } catch {
      setDetectedIngredients([])
    } finally {
      setDetecting(false)
    }
  }

  const toggleIngredient = (ing: string) => {
    setSelectedIngredients(prev =>
      prev.includes(ing) ? prev.filter(i => i !== ing) : [...prev, ing]
    )
  }

  const handleGenerateRecipe = () => {
    if (selectedIngredients.length === 0) return
    navigate(`/recipes?ingredients=${encodeURIComponent(selectedIngredients.join(', '))}`)
  }

  const reset = () => {
    setImage(null)
    setImageFile(null)
    setDetectedIngredients(null)
    setSelectedIngredients([])
    setConfidence(null)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-brand-orange px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Camera size={16} /> Photo → Recipe AI
        </div>
        <h1 className="section-title">📸 Snap Your Ingredients</h1>
        <p className="section-subtitle">Upload a photo of your fridge or vegetables and AI will detect your ingredients</p>
      </div>

      {/* Upload Area */}
      {!image ? (
        <div
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => fileRef.current?.click()}
          className={`border-3 border-dashed rounded-3xl p-16 text-center cursor-pointer transition-all duration-300 ${
            dragOver
              ? 'border-brand-orange bg-orange-50 scale-[1.01]'
              : 'border-orange-200 bg-white hover:border-brand-orange hover:bg-orange-50'
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }}
          />
          <div className="text-6xl mb-4 animate-float">📸</div>
          <h3 className="text-xl font-display font-bold text-brand-brown mb-2">
            Upload a Food Photo
          </h3>
          <p className="text-brand-brown-light text-sm mb-6 max-w-sm mx-auto">
            Take a photo of your refrigerator, vegetables, or any food items. AI will detect all ingredients!
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button className="btn-primary text-sm py-3 px-6" onClick={e => { e.stopPropagation(); fileRef.current?.click() }}>
              <Upload size={16} /> Upload Photo
            </button>
          </div>
          <p className="text-xs text-brand-brown-light mt-4">Supports JPG, PNG, WEBP • Max 10MB</p>
          <div className="flex gap-4 justify-center mt-6 text-xs text-brand-brown-light">
            {['🧊 Fridge', '🥦 Vegetables', '🧅 Ingredients', '🍳 Food Items'].map(t => (
              <span key={t} className="bg-orange-50 px-3 py-1.5 rounded-full border border-orange-100">{t}</span>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Image Preview */}
          <div className="card overflow-hidden">
            <div className="relative">
              <img src={image} alt="Uploaded food" className="w-full h-72 object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              <button
                onClick={reset}
                className="absolute top-3 right-3 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center text-brand-brown hover:bg-white shadow-md"
              >
                <X size={16} />
              </button>
              {!detecting && !detectedIngredients && (
                <div className="absolute bottom-4 left-4 right-4">
                  <button onClick={handleDetect} className="btn-primary w-full py-3">
                    <Zap size={18} /> Detect Ingredients
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Detecting */}
          {detecting && (
            <div className="card p-10">
              <LoadingSpinner size="lg" message="AI is analyzing your photo..." className="py-4" />
              <div className="flex justify-center gap-6 mt-4 text-sm text-brand-brown-light">
                {['🔍 Scanning...', '🧠 Analyzing...', '✅ Detecting...'].map((s, i) => (
                  <span
                    key={s}
                    className="animate-pulse"
                    style={{ animationDelay: `${i * 0.3}s` }}
                  >{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Results */}
          {detectedIngredients && !detecting && (
            <div className="card p-6 animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-brand-brown text-xl">
                  📸 Image Detected
                </h3>
                <div className="flex items-center gap-2">
                  {confidence && (
                    <span className="badge-green text-xs">
                      {Math.round(confidence * 100)}% confidence
                    </span>
                  )}
                  <button
                    onClick={handleDetect}
                    className="w-8 h-8 bg-orange-50 text-brand-orange rounded-lg flex items-center justify-center hover:bg-orange-100 transition-colors"
                    title="Re-detect"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>

              {confidence && confidence < 0.8 && (
                <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4 text-sm">
                  <AlertTriangle size={16} className="text-yellow-600 mt-0.5" />
                  <span className="text-yellow-800">Some ingredients may not be detected accurately. Please verify and adjust.</span>
                </div>
              )}

              <p className="text-brand-brown-light text-sm mb-4">
                Dharma Chef found <strong className="text-brand-orange">{detectedIngredients.length} ingredients</strong>.
                Select the ones you want to use:
              </p>

              <div className="flex flex-wrap gap-2 mb-6">
                {detectedIngredients.map(ing => (
                  <button
                    key={ing}
                    onClick={() => toggleIngredient(ing)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                      selectedIngredients.includes(ing)
                        ? 'bg-brand-orange text-white'
                        : 'bg-orange-50 text-brand-brown border border-orange-200 hover:border-brand-orange'
                    }`}
                  >
                    {selectedIngredients.includes(ing) ? '✓' : '+'} {ing}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleGenerateRecipe}
                  disabled={selectedIngredients.length === 0}
                  className="btn-primary flex-1 py-3"
                >
                  <Zap size={18} /> Generate Recipe ({selectedIngredients.length} ingredients)
                </button>
                <button onClick={reset} className="btn-secondary px-4">
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tips */}
      <div className="mt-10 grid sm:grid-cols-3 gap-4">
        {[
          { icon: '📸', title: 'Good Lighting', desc: 'Take photos in bright, natural light for best detection accuracy.' },
          { icon: '🎯', title: 'Clear View', desc: 'Ensure ingredients are clearly visible without obstructions.' },
          { icon: '🔄', title: 'Multiple Angles', desc: 'If detection misses items, try a different angle or closer shot.' },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="bg-white p-5 rounded-2xl border border-orange-100 text-center">
            <div className="text-3xl mb-2">{icon}</div>
            <h4 className="font-semibold text-brand-brown text-sm mb-1">{title}</h4>
            <p className="text-xs text-brand-brown-light">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
