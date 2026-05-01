// __tests__/srt-parser.test.ts
import { parseSRT, buildTranscript, getSegmentsBetween } from '@/lib/srt-parser'

const SAMPLE_SRT = `1
00:00:02,700 --> 00:00:05,133
olá sejam muito bem vindos ao sinápticos

2
00:00:05,333 --> 00:00:07,700
sinápticos é um podcast que a gente tá começando hoje

3
00:01:56,000 --> 00:02:12,000
confiança talento e competência são coisas próximas`

describe('parseSRT', () => {
  it('retorna segmentos com campos corretos', () => {
    const segments = parseSRT(SAMPLE_SRT)
    expect(segments).toHaveLength(3)
    expect(segments[0]).toMatchObject({
      index: 1,
      start: '00:00:02,700',
      end: '00:00:05,133',
      text: 'olá sejam muito bem vindos ao sinápticos',
      startSeconds: 2.7,
      endSeconds: 5.133,
    })
  })

  it('converte timestamps para segundos corretamente', () => {
    const segments = parseSRT(SAMPLE_SRT)
    expect(segments[2].startSeconds).toBeCloseTo(116, 0)
    expect(segments[2].endSeconds).toBeCloseTo(132, 0)
  })

  it('ignora blocos malformados sem quebrar', () => {
    const badSRT = `1\n00:00:01,000 --> 00:00:02,000\ntexto ok\n\nblocomalformado`
    const segments = parseSRT(badSRT)
    expect(segments).toHaveLength(1)
  })

  it('retorna array vazio para input vazio', () => {
    expect(parseSRT('')).toHaveLength(0)
    expect(parseSRT('   \n\n   ')).toHaveLength(0)
  })

  it('ignora segmentos com timestamp malformado', () => {
    const badTimestamp = `1\n00:00:01.000 --> 00:00:02.000\ntexto com ponto\n\n2\n00:00:03,000 --> 00:00:04,000\ntexto com vírgula`
    const segments = parseSRT(badTimestamp)
    expect(segments).toHaveLength(1)
    expect(segments[0].text).toBe('texto com vírgula')
  })
})

describe('buildTranscript', () => {
  it('concatena segmentos com timestamps', () => {
    const segments = parseSRT(SAMPLE_SRT)
    const transcript = buildTranscript(segments)
    expect(transcript).toContain('[00:00:02,700]')
    expect(transcript).toContain('olá sejam muito bem vindos ao sinápticos')
  })
})

describe('getSegmentsBetween', () => {
  it('filtra segmentos pelo intervalo de tempo', () => {
    const segments = parseSRT(SAMPLE_SRT)
    const result = getSegmentsBetween(segments, 0, 10)
    expect(result).toHaveLength(2)
    expect(result[0].text).toContain('olá')
  })

  it('inclui segmentos que atravessam os limites do intervalo', () => {
    const segments = parseSRT(SAMPLE_SRT)
    // segment 1: 2.7 → 5.133, segment 2: 5.333 → 7.700
    // window: 4 → 6 — both segments overlap this window
    const result = getSegmentsBetween(segments, 4, 6)
    expect(result).toHaveLength(2)
  })
})
