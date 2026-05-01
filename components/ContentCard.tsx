// components/ContentCard.tsx
'use client'
import { useState } from 'react'
import type { ProductionPackage } from '@/types'

interface Props {
  pkg: ProductionPackage
}

const TYPE_COLORS: Record<string, string> = {
  reel_tipografia: 'bg-violet-100 text-violet-800',
  reel_corte: 'bg-blue-100 text-blue-800',
  carrossel: 'bg-emerald-100 text-emerald-800',
  youtube_cut: 'bg-red-100 text-red-800',
}

export function ContentCard({ pkg }: Props) {
  const [expandedScript, setExpandedScript] = useState(false)
  const [expandedSlides, setExpandedSlides] = useState(false)
  const [copied, setCopied] = useState(false)

  const colorClass = TYPE_COLORS[pkg.content_type.id] ?? 'bg-gray-100 text-gray-800'

  const fullText = [
    pkg.kinetic_script
      ? `SCRIPT:\n${pkg.kinetic_script.map(l => `[${l.timing_hint}] ${l.text}`).join('\n')}`
      : '',
    pkg.cut_instructions ? `CORTE:\n${pkg.cut_instructions}` : '',
    pkg.slides
      ? `SLIDES:\n${pkg.slides.map(s => `Slide ${s.slide_number}: ${s.title}\n${s.body}`).join('\n\n')}`
      : '',
    pkg.title_suggestions ? `TÍTULOS:\n${pkg.title_suggestions.join('\n')}` : '',
    pkg.description ? `DESCRIÇÃO:\n${pkg.description}` : '',
    pkg.thumbnail_concept ? `THUMBNAIL: ${pkg.thumbnail_concept}` : '',
    `LEGENDA:\n${pkg.caption}`,
    `HASHTAGS: ${pkg.hashtags.join(' ')}`,
    pkg.editing_notes ? `NOTAS: ${pkg.editing_notes}` : '',
  ].filter(Boolean).join('\n\n')

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${colorClass}`}>
            {pkg.content_type.name}
          </span>
          <h3 className="font-semibold text-gray-800 mt-2 truncate">{pkg.moment.title}</h3>
          <p className="text-xs text-gray-400 mt-1">
            ⏱ {pkg.timestamps.start} → {pkg.timestamps.end}
          </p>
        </div>
        <button
          onClick={handleCopy}
          className="shrink-0 text-xs bg-gray-100 hover:bg-violet-100 text-gray-600 hover:text-violet-700 px-3 py-1.5 rounded-lg transition-colors"
        >
          {copied ? '✅ Copiado' : '📋 Copiar'}
        </button>
      </div>

      <p className="text-xs text-gray-500 italic mb-3">{pkg.moment.justification}</p>

      <div className="space-y-3">
        {pkg.kinetic_script && pkg.kinetic_script.length > 0 && (
          <div>
            <p className="text-xs font-medium text-gray-600 mb-1">Script de Tipografia</p>
            <div className="bg-gray-50 rounded-lg p-3 text-xs font-mono text-gray-700 space-y-1">
              {pkg.kinetic_script.slice(0, expandedScript ? undefined : 4).map((l, i) => (
                <div key={i}><span className="text-gray-400">[{l.timing_hint}]</span> {l.text}</div>
              ))}
              {!expandedScript && pkg.kinetic_script.length > 4 && (
                <button className="text-violet-500 cursor-pointer" onClick={() => setExpandedScript(true)}>
                  + {pkg.kinetic_script.length - 4} linhas
                </button>
              )}
            </div>
          </div>
        )}

        {pkg.slides && pkg.slides.length > 0 && (
          <div>
            <p className="text-xs font-medium text-gray-600 mb-1">Slides ({pkg.slides.length})</p>
            <div className="space-y-2">
              {pkg.slides.slice(0, expandedSlides ? undefined : 2).map(slide => (
                <div key={slide.slide_number} className="bg-gray-50 rounded-lg p-3 text-xs">
                  <p className="font-medium text-gray-700">Slide {slide.slide_number}: {slide.title}</p>
                  <p className="text-gray-500 mt-1">{slide.body}</p>
                </div>
              ))}
              {!expandedSlides && pkg.slides.length > 2 && (
                <button className="text-xs text-violet-500" onClick={() => setExpandedSlides(true)}>
                  + {pkg.slides.length - 2} slides
                </button>
              )}
            </div>
          </div>
        )}

        {pkg.title_suggestions && (
          <div>
            <p className="text-xs font-medium text-gray-600 mb-1">Títulos YouTube</p>
            <ul className="space-y-1">
              {pkg.title_suggestions.map((t, i) => (
                <li key={i} className="text-xs text-gray-600">📌 {t}</li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <p className="text-xs font-medium text-gray-600 mb-1">Legenda</p>
          <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{pkg.caption}</p>
        </div>

        <p className="text-xs text-gray-400">{pkg.hashtags.join(' ')}</p>

        {pkg.editing_notes && (
          <div className="border-t pt-3 mt-3">
            <p className="text-xs font-medium text-gray-600 mb-1">Notas de Edição</p>
            <p className="text-xs text-gray-500">{pkg.editing_notes}</p>
          </div>
        )}
      </div>
    </div>
  )
}
