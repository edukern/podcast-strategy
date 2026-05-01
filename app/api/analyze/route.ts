// app/api/analyze/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { callClaude, extractJSON } from '@/lib/claude'
import { buildTranscript } from '@/lib/srt-parser'
import type { Config, ContentMoment, SRTSegment } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { segments, config, episodeTitle } = await req.json() as {
      segments: SRTSegment[]
      config: Config
      episodeTitle: string
    }

    if (!segments || !Array.isArray(segments) || !config?.content_types || !episodeTitle) {
      return NextResponse.json({ error: 'Payload inválido' }, { status: 400 })
    }

    const enabledTypes = config.content_types.filter(t => t.enabled)
    if (enabledTypes.length === 0) {
      return NextResponse.json({ error: 'Nenhum tipo de conteúdo habilitado' }, { status: 400 })
    }

    const typesDescription = enabledTypes.map(t => {
      const duration = t.duration
        ? `${t.duration.min}–${t.duration.max}s`
        : t.slides
        ? `${t.slides.min}–${t.slides.max} slides`
        : 'variável'
      return [
        `**${t.id}** — ${t.name}`,
        `Descrição: ${t.description}`,
        `Duração/tamanho: ${duration}`,
        `Quantidade desejada: ${t.count}`,
        `Boas práticas: ${t.best_practices.join(' | ')}`,
      ].join('\n')
    }).join('\n\n')

    const transcript = buildTranscript(segments)

    const prompt = `Analise a transcrição do episódio "${episodeTitle}" do podcast ${config.podcast.name} e identifique os melhores momentos para cada tipo de conteúdo.

## Sobre o Podcast
Nicho: ${config.podcast.niche}
Tom: ${config.podcast.tone}
Hosts: ${config.podcast.hosts.map(h => `${h.name} (${h.role})`).join(', ')}

## Tipos de Conteúdo Solicitados
${typesDescription}

## Transcrição Completa
${transcript}

## Instrução
Retorne APENAS JSON válido com esta estrutura exata:
{
  "moments": [
    {
      "type_id": "id_do_tipo",
      "title": "título curto e descritivo do momento (máx 60 chars)",
      "start": "HH:MM:SS",
      "end": "HH:MM:SS",
      "startSeconds": 0,
      "endSeconds": 0,
      "justification": "por que este momento funciona para este tipo de conteúdo (1-2 frases)"
    }
  ]
}

Regras:
- Identifique EXATAMENTE o número de momentos solicitado por tipo (campo "count")
- Prefira momentos com falas completas, sem corte no meio de uma ideia
- Os timestamps devem corresponder exatamente ao que está na transcrição
- startSeconds e endSeconds devem ser números (segundos totais)`

    const raw = await callClaude(prompt, 4096)
    const contentMap = extractJSON(raw) as { moments: ContentMoment[] }

    if (!Array.isArray(contentMap.moments)) {
      throw new Error('Resposta da IA não contém um array de momentos')
    }

    return NextResponse.json(contentMap)
  } catch (error) {
    console.error('analyze error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro interno' },
      { status: 500 }
    )
  }
}
