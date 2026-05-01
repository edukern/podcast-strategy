// hooks/useGenerate.ts
'use client'
import { useState, useCallback } from 'react'
import { parseSRT } from '@/lib/srt-parser'
import type { Config, ContentMoment, ProductionPackage, AppState, SRTSegment } from '@/types'

export interface GenerateState {
  appState: AppState
  segments: SRTSegment[]
  moments: ContentMoment[]
  packages: ProductionPackage[]
  progress: { current: number; total: number; title: string }
  error: string | null
}

export function useGenerate() {
  const [state, setState] = useState<GenerateState>({
    appState: 'idle',
    segments: [],
    moments: [],
    packages: [],
    progress: { current: 0, total: 0, title: '' },
    error: null,
  })

  const generate = useCallback(async (
    srtContent: string,
    episodeTitle: string,
    config: Config
  ) => {
    setState(s => ({ ...s, appState: 'analyzing', error: null, packages: [] }))

    try {
      const segments = parseSRT(srtContent)
      if (segments.length === 0) throw new Error('Arquivo SRT vazio ou inválido')

      setState(s => ({ ...s, segments }))

      // Stage 1
      const analyzeRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ segments, config, episodeTitle }),
      })
      if (!analyzeRes.ok) {
        const err = await analyzeRes.json()
        throw new Error(err.error ?? 'Erro no Stage 1')
      }
      const { moments } = await analyzeRes.json() as { moments: ContentMoment[] }
      setState(s => ({ ...s, moments, appState: 'generating' }))

      // Stage 2 — SSE
      const generateRes = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moments, segments, config }),
      })
      if (!generateRes.body) throw new Error('SSE não suportado')

      const reader = generateRes.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const event = JSON.parse(line.slice(6))

          if (event.type === 'progress') {
            setState(s => ({
              ...s,
              progress: { current: event.current, total: event.total, title: event.title },
            }))
          } else if (event.type === 'package') {
            setState(s => ({ ...s, packages: [...s.packages, event.package] }))
          } else if (event.type === 'complete') {
            setState(s => ({ ...s, appState: 'done' }))
          } else if (event.type === 'error') {
            console.warn('Package error:', event.error)
          }
        }
      }
    } catch (err) {
      setState(s => ({
        ...s,
        appState: 'error',
        error: err instanceof Error ? err.message : String(err),
      }))
    }
  }, [])

  const reset = useCallback(() => {
    setState({
      appState: 'idle',
      segments: [],
      moments: [],
      packages: [],
      progress: { current: 0, total: 0, title: '' },
      error: null,
    })
  }, [])

  return { ...state, generate, reset }
}
