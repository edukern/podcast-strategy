// app/page.tsx
'use client'
import { useEffect, useState } from 'react'
import { SRTUpload } from '@/components/SRTUpload'
import { loadConfig } from '@/lib/config'
import { useGenerate } from '@/hooks/useGenerate'
import type { Config } from '@/types'

export default function Home() {
  const [config, setConfig] = useState<Config | null>(null)
  const { appState, progress, packages, error, generate, reset } = useGenerate()

  useEffect(() => {
    setConfig(loadConfig())
  }, [])

  if (!config) return null

  const handleSubmit = (srtContent: string, episodeTitle: string) => {
    generate(srtContent, episodeTitle, config)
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

  // appState === 'done' — placeholder until Task 10 adds ResultsView
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <p className="text-gray-500">{packages.length} peça(s) gerada(s) — resultados em breve</p>
      <button onClick={reset} className="mt-4 text-violet-600 underline text-sm">Novo episódio</button>
    </div>
  )
}
