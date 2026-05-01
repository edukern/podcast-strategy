// lib/srt-parser.ts
import type { SRTSegment } from '@/types'

function timeToSeconds(time: string): number {
  const [hms, ms] = time.split(',')
  const [h, m, s] = hms.split(':').map(Number)
  return h * 3600 + m * 60 + s + Number(ms) / 1000
}

export function parseSRT(content: string): SRTSegment[] {
  const blocks = content.trim().split(/\n\n+/)
  const segments: SRTSegment[] = []

  for (const block of blocks) {
    const lines = block.trim().split('\n')
    if (lines.length < 3) continue

    const index = parseInt(lines[0])
    if (isNaN(index)) continue

    const timeParts = lines[1].split(' --> ')
    if (timeParts.length !== 2) continue

    const start = timeParts[0].trim()
    const end = timeParts[1].trim()
    const text = lines.slice(2).join(' ').trim()

    segments.push({
      index,
      start,
      end,
      startSeconds: timeToSeconds(start),
      endSeconds: timeToSeconds(end),
      text,
    })
  }

  return segments
}

export function buildTranscript(segments: SRTSegment[]): string {
  return segments.map(s => `[${s.start}] ${s.text}`).join('\n')
}

export function getSegmentsBetween(
  segments: SRTSegment[],
  startSeconds: number,
  endSeconds: number
): SRTSegment[] {
  return segments.filter(
    s => s.startSeconds >= startSeconds && s.endSeconds <= endSeconds
  )
}
