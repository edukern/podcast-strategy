// __tests__/markdown-export.test.ts
import { exportToMarkdown } from '@/lib/markdown-export'
import type { ProductionPackage, ContentMoment, ContentType } from '@/types'

const mockMoment: ContentMoment = {
  type_id: 'reel_tipografia',
  title: 'Confiança e talento',
  start: '00:01:56',
  end: '00:02:12',
  startSeconds: 116,
  endSeconds: 132,
  justification: 'Frase impactante e contraintuitiva',
}

const mockContentType: ContentType = {
  id: 'reel_tipografia',
  name: 'Reel — Tipografia Cinética',
  enabled: true,
  platforms: ['Instagram Reels'],
  duration: { min: 30, max: 60 },
  count: 3,
  description: 'tipografia',
  best_practices: [],
  output_includes: ['timestamps', 'kinetic_script', 'caption', 'hashtags'],
}

const mockPackage: ProductionPackage = {
  moment: mockMoment,
  content_type: mockContentType,
  timestamps: { start: '00:01:56', end: '00:02:12' },
  transcript: 'confiança talento e competência são coisas próximas',
  kinetic_script: [{ text: 'confiança', timing_hint: 'aparece aos 0s' }],
  caption: 'Seu cérebro não distingue confiança de talento. 🧠',
  hashtags: ['#neurociencia', '#sinapticos'],
}

describe('exportToMarkdown', () => {
  it('gera markdown com título do episódio', () => {
    const md = exportToMarkdown('E01 — Piloto', [mockPackage])
    expect(md).toContain('# Sinápticos — E01 — Piloto')
    expect(md).toContain('Estratégia de Conteúdo')
  })

  it('inclui o nome do tipo de conteúdo', () => {
    const md = exportToMarkdown('E01', [mockPackage])
    expect(md).toContain('Reel — Tipografia Cinética')
  })

  it('inclui timestamps', () => {
    const md = exportToMarkdown('E01', [mockPackage])
    expect(md).toContain('00:01:56')
    expect(md).toContain('00:02:12')
  })

  it('inclui caption e hashtags', () => {
    const md = exportToMarkdown('E01', [mockPackage])
    expect(md).toContain('Seu cérebro não distingue confiança de talento')
    expect(md).toContain('#neurociencia')
  })

  it('retorna string vazia de packages para array vazio', () => {
    const md = exportToMarkdown('E01', [])
    expect(md).toContain('# Sinápticos')
    expect(md).not.toContain('###')
  })
})
