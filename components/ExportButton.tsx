// components/ExportButton.tsx
'use client'
import { exportToMarkdown } from '@/lib/markdown-export'
import type { ProductionPackage } from '@/types'

interface Props {
  episodeTitle: string
  packages: ProductionPackage[]
}

export function ExportButton({ episodeTitle, packages }: Props) {
  const handleExport = () => {
    const md = exportToMarkdown(episodeTitle, packages)
    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${episodeTitle.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-strategy.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <button
      onClick={handleExport}
      className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
    >
      ⬇️ Exportar .md
    </button>
  )
}
