// lib/markdown-export.ts
import type { ProductionPackage } from '@/types'

function formatPackage(pkg: ProductionPackage, index: number): string {
  const lines: string[] = []

  lines.push(`### ${index + 1}. ${pkg.moment.title}`)
  lines.push(`**Tipo:** ${pkg.content_type.name}`)
  lines.push(`**Plataformas:** ${pkg.content_type.platforms.join(', ')}`)
  lines.push(`**Timestamps:** \`${pkg.timestamps.start}\` → \`${pkg.timestamps.end}\``)
  lines.push(`**Por que funciona:** ${pkg.moment.justification}`)
  lines.push('')
  lines.push(`**Transcrição do trecho:**`)
  lines.push(`> ${pkg.transcript}`)
  lines.push('')

  if (pkg.kinetic_script && pkg.kinetic_script.length > 0) {
    lines.push('**Script de Tipografia (palavra por palavra):**')
    lines.push('```')
    pkg.kinetic_script.forEach(line => {
      lines.push(`${line.timing_hint}: ${line.text}`)
    })
    lines.push('```')
    lines.push('')
  }

  if (pkg.cut_instructions) {
    lines.push(`**Instruções de Corte:**`)
    lines.push(pkg.cut_instructions)
    lines.push('')
  }

  if (pkg.slides && pkg.slides.length > 0) {
    lines.push('**Slides do Carrossel:**')
    pkg.slides.forEach(slide => {
      lines.push(`**Slide ${slide.slide_number}: ${slide.title}**`)
      lines.push(slide.body)
    })
    lines.push('')
  }

  if (pkg.title_suggestions && pkg.title_suggestions.length > 0) {
    lines.push('**Sugestões de Título (YouTube):**')
    pkg.title_suggestions.forEach((t, i) => lines.push(`${i + 1}. ${t}`))
    lines.push('')
  }

  if (pkg.description) {
    lines.push('**Descrição YouTube:**')
    lines.push(pkg.description)
    lines.push('')
  }

  if (pkg.thumbnail_concept) {
    lines.push(`**Conceito de Thumbnail:** ${pkg.thumbnail_concept}`)
    lines.push('')
  }

  lines.push('**Legenda:**')
  lines.push(pkg.caption)
  lines.push('')
  lines.push(`**Hashtags:** ${pkg.hashtags.join(' ')}`)

  if (pkg.editing_notes) {
    lines.push('')
    lines.push(`**Notas de Edição:** ${pkg.editing_notes}`)
  }

  return lines.join('\n')
}

export function exportToMarkdown(episodeTitle: string, packages: ProductionPackage[]): string {
  const now = new Date().toLocaleDateString('pt-BR')
  const lines: string[] = []

  lines.push(`# Sinápticos — ${episodeTitle}`)
  lines.push(`## Estratégia de Conteúdo`)
  lines.push(`*Gerado em ${now} | ${packages.length} peça(s) de conteúdo*`)
  lines.push('')

  if (packages.length === 0) {
    lines.push('Nenhuma peça gerada.')
    return lines.join('\n')
  }

  const byType = packages.reduce<Record<string, ProductionPackage[]>>((acc, pkg) => {
    const key = pkg.content_type.name
    acc[key] = acc[key] ?? []
    acc[key].push(pkg)
    return acc
  }, {})

  for (const [typeName, pkgs] of Object.entries(byType)) {
    lines.push(`---`)
    lines.push('')
    lines.push(`## ${typeName} (${pkgs.length})`)
    lines.push('')
    pkgs.forEach((pkg, i) => {
      lines.push(formatPackage(pkg, i))
      lines.push('')
    })
  }

  return lines.join('\n')
}
