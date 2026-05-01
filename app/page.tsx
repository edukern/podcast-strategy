// app/page.tsx
'use client'
import { useEffect, useState } from 'react'
import { SRTUpload } from '@/components/SRTUpload'
import { ContentCard } from '@/components/ContentCard'
import { ExportButton } from '@/components/ExportButton'
import { loadConfig } from '@/lib/config'
import { useGenerate } from '@/hooks/useGenerate'
import type { Config, ProductionPackage } from '@/types'

function ResultsView({
  packages,
  onReset,
  episodeTitle,
}: {
  packages: ProductionPackage[]
  onReset: () => void
  episodeTitle: string
}) {
  const types = [...new Set(packages.map(p => p.content_type.name))].sort()
  const [activeTab, setActiveTab] = useState(types[0] ?? '')
  const filtered = packages.filter(p => p.content_type.name === activeTab)

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Estratégia Gerada</h1>
          <p className="text-gray-400 text-sm">{packages.length} peça(s) de conteúdo</p>
        </div>
        <div className="flex gap-3">
          <ExportButton episodeTitle={episodeTitle || 'Episódio'} packages={packages} />
          <button onClick={onReset} className="text-sm text-gray-500 hover:text-violet-600 underline">
            Novo episódio
          </button>
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto mb-6 pb-1">
        {types.map(type => (
          <button
            key={type}
            onClick={() => setActiveTab(type)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === type
                ? 'bg-violet-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-violet-300'
            }`}
          >
            {type} ({packages.filter(p => p.content_type.name === type).length})
          </button>
        ))}
      </div>
      <div className="space-y-4">
        {filtered.map((pkg, i) => <ContentCard key={i} pkg={pkg} />)}
      </div>
    </div>
  )
}

export default function Home() {
  const [config, setConfig] = useState<Config | null>(null)
  const [episodeTitle, setEpisodeTitle] = useState<string>('')
  const { appState, progress, packages, error, generate, reset } = useGenerate()

  useEffect(() => {
    setConfig(loadConfig())
  }, [])

  if (!config) return null

  const handleSubmit = (srtContent: string, title: string) => {
    setEpisodeTitle(title)
    generate(srtContent, title, config)
  }

  if (appState === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Gerar Estratégia</h1>
        <p className="text-gray-500 mb-8">Podcast: <strong>{config.podcast.name}</strong></p>
        <SRTUpload onSubmit={handleSubmit} />
      </div>
    )
  }

  if (appState === 'analyzing') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
        <div className="text-5xl animate-pulse">🧠</div>
        <h2 className="text-xl font-semibold text-gray-700">Mapeando os melhores momentos…</h2>
        <p className="text-gray-400 text-sm">Estágio 1 de 2 — analisando a transcrição completa</p>
      </div>
    )
  }

  if (appState === 'generating') {
    const pct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-6 px-4">
        <div className="text-5xl">✍️</div>
        <h2 className="text-xl font-semibold text-gray-700">Gerando pacotes de produção…</h2>
        <div className="w-full max-w-sm">
          <div className="flex justify-between text-sm text-gray-500 mb-1">
            <span>{progress.current} de {progress.total}</span>
            <span>{pct}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-violet-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          {progress.title && (
            <p className="text-xs text-gray-400 mt-2 text-center truncate">
              Criando: {progress.title}
            </p>
          )}
        </div>
        {packages.length > 0 && (
          <p className="text-sm text-violet-600">{packages.length} peça(s) gerada(s)</p>
        )}
      </div>
    )
  }

  if (appState === 'error') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
        <div className="text-5xl">❌</div>
        <h2 className="text-xl font-semibold text-red-600">Erro ao gerar estratégia</h2>
        <p className="text-gray-500 max-w-sm text-center">{error}</p>
        <button onClick={reset} className="bg-violet-600 text-white px-6 py-2 rounded-lg hover:bg-violet-700">
          Tentar novamente
        </button>
      </div>
    )
  }

  if (appState === 'done') {
    return <ResultsView packages={packages} onReset={reset} episodeTitle={episodeTitle} />
  }

  return null
}
