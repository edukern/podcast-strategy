// app/api/generate/route.ts
import { NextRequest } from 'next/server'
import { callClaude, extractJSON } from '@/lib/claude'
import { getSegmentsBetween } from '@/lib/srt-parser'
import type { Config, ContentMoment, ContentType, ProductionPackage, SRTSegment } from '@/types'

function send(controller: ReadableStreamDefaultController, encoder: TextEncoder, data: object) {
  controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
}

async function generatePackage(
  moment: ContentMoment,
  contentType: ContentType,
  segments: SRTSegment[],
  config: Config
): Promise<ProductionPackage> {
  const relevant = getSegmentsBetween(segments, moment.startSeconds, moment.endSeconds)
  const transcript = relevant.map(s => s.text).join(' ')

  const out = contentType.output_includes

  const jsonFields = [
    out.includes('kinetic_script')
      ? `"kinetic_script": [{"text": "palavra ou frase", "timing_hint": "aparece aos Xs"}]`
      : null,
    out.includes('cut_instructions')
      ? `"cut_instructions": "onde exatamente cortar e o que focar na edição"`
      : null,
    out.includes('slides_content')
      ? `"slides": [{"slide_number": 1, "title": "título do slide", "body": "conteúdo do slide"}]`
      : null,
    out.includes('title_suggestions')
      ? `"title_suggestions": ["título opção 1", "título opção 2", "título opção 3"]`
      : null,
    out.includes('description')
      ? `"description": "descrição completa para YouTube (200-300 palavras)"`
      : null,
    out.includes('thumbnail_concept')
      ? `"thumbnail_concept": "descrição visual detalhada da thumbnail"`
      : null,
    `"caption": "legenda completa pronta para postar em ${contentType.platforms[0] ?? 'redes sociais'}"`,
    `"hashtags": ${JSON.stringify(config.defaults.hashtags)}`,
    out.includes('editing_notes')
      ? `"editing_notes": "instruções específicas de edição para este trecho"`
      : null,
  ].filter(Boolean).join(',\n  ')

  const prompt = `Você é um redator especializado em conteúdo para redes sociais de podcasts brasileiros.

## Contexto do Podcast
Nome: ${config.podcast.name}
Nicho: ${config.podcast.niche}
Tom: ${config.podcast.tone}
Hosts: ${config.podcast.hosts.map(h => `${h.name} (${h.role})`).join(', ')}

## Tipo de Conteúdo
${contentType.name}
Descrição: ${contentType.description}
Plataformas: ${contentType.platforms.join(', ')}

Boas práticas obrigatórias:
${contentType.best_practices.map(bp => `- ${bp}`).join('\n')}

## Trecho do episódio
Timestamps: ${moment.start} → ${moment.end}
Por que este trecho foi selecionado: ${moment.justification}
Transcrição: "${transcript}"

## Instrução
Gere o pacote de produção completo. Retorne APENAS JSON válido:
{
  ${jsonFields}
}

Tom: ${config.podcast.tone}. Idioma: ${config.podcast.language}. CTA: "${config.defaults.cta}".
${contentType.id === 'reel_tipografia' ? 'Para kinetic_script: quebre o texto em frases curtas de 3-6 palavras, cada uma como uma entrada separada no array.' : ''}
${contentType.id === 'carrossel' ? `Para slides: gere entre ${contentType.slides?.min ?? 5} e ${contentType.slides?.max ?? 8} slides.` : ''}`

  const raw = await callClaude(prompt, 2048)
  const generated = extractJSON(raw) as Partial<ProductionPackage>

  return {
    moment,
    content_type: contentType,
    timestamps: { start: moment.start, end: moment.end },
    transcript,
    caption: '',
    hashtags: config.defaults.hashtags,
    ...generated,
  }
}

export async function POST(req: NextRequest) {
  let moments: ContentMoment[], segments: SRTSegment[], config: Config
  try {
    const body = await req.json() as {
      moments: ContentMoment[]
      segments: SRTSegment[]
      config: Config
    }
    moments = body.moments
    segments = body.segments
    config = body.config
  } catch {
    return new Response('Payload inválido', { status: 400 })
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        send(controller, encoder, { type: 'start', total: moments.length })

        for (let i = 0; i < moments.length; i++) {
          const moment = moments[i]
          const contentType = config.content_types.find(t => t.id === moment.type_id)

          if (!contentType) {
            send(controller, encoder, {
              type: 'error',
              error: `Tipo desconhecido: ${moment.type_id}`,
            })
            continue
          }

          send(controller, encoder, {
            type: 'progress',
            current: i + 1,
            total: moments.length,
            title: moment.title,
          })

          try {
            const pkg = await generatePackage(moment, contentType, segments, config)
            send(controller, encoder, { type: 'package', package: pkg })
          } catch (err) {
            send(controller, encoder, {
              type: 'error',
              error: `Falha em "${moment.title}": ${err instanceof Error ? err.message : String(err)}`,
            })
          }
        }

        send(controller, encoder, { type: 'complete' })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
