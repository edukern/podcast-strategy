// lib/srt-parser.ts
import type { SRTSegment } from '@/types'

function timeToSeconds(time: string): number | null {
  const parts = time.split(',')
  if (parts.length !== 2) return null
  const [hms, ms] = parts
  const hmsParts = hms.split(':')
  if (hmsParts.length !== 3) return null
  const [h, m, s] = hmsParts.map(Number)
  const msNum = Number(ms)
  if ([h, m, s, msNum].some(isNaN)) return null
  return h * 3600 + m * 60 + s + msNum / 1000
}

export function parseSRT(content: string): SRTSegment[] {
  const normalized = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const blocks = normalized.trim().split(/\n\n+/)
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

    const startSeconds = timeToSeconds(start)
    const endSeconds = timeToSeconds(end)
    if (startSeconds === null || endSeconds === null) continue

    const text = lines.slice(2).join(' ').trim()

    segments.push({ index, start, end, startSeconds, endSeconds, text })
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
    s => s.startSeconds < endSeconds && s.endSeconds > startSeconds
  )
}
