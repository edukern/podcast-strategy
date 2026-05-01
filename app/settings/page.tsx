// app/settings/page.tsx
'use client'
import { useEffect, useState } from 'react'
import { ContentTypeEditor } from '@/components/ContentTypeEditor'
import { loadConfig, saveConfig, updateContentType, removeContentType } from '@/lib/config'
import type { Config, ContentType } from '@/types'

const EMPTY_TYPE: ContentType = {
  id: '',
  name: 'Novo Tipo de Conteúdo',
  enabled: true,
  platforms: ['Instagram'],
  count: 2,
  description: 'Descrição do tipo de conteúdo',
  best_practices: ['Adicione boas práticas aqui'],
  output_includes: ['timestamps', 'caption', 'hashtags'],
}

export default function Settings() {
  const [config, setConfig] = useState<Config | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setConfig(loadConfig())
  }, [])

  if (!config) return null

  const handleUpdate = (updated: ContentType) => {
    const next = updateContentType(config, updated)
    setConfig(next)
    saveConfig(next)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleDelete = (typeId: string) => {
    if (!confirm('Remover este tipo de conteúdo?')) return
    const next = removeContentType(config, typeId)
    setConfig(next)
    saveConfig(next)
  }

  const handleAdd = () => {
    const id = `custom_${Date.now()}`
    const newType: ContentType = { ...EMPTY_TYPE, id }
    const next = { ...config, content_types: [...config.content_types, newType] }
    setConfig(next)
    saveConfig(next)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Configurações</h1>
          <p className="text-gray-400 text-sm">Podcast: {config.podcast.name}</p>
        </div>
        {saved && (
          <span className="text-sm text-green-600 font-medium">✅ Salvo</span>
        )}
      </div>

      <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">
        Tipos de Conteúdo
      </h2>

      <div className="space-y-3 mb-4">
        {config.content_types.map(ct => (
          <ContentTypeEditor
            key={ct.id}
            contentType={ct}
            onSave={handleUpdate}
            onDelete={() => handleDelete(ct.id)}
          />
        ))}
      </div>

      <button
        onClick={handleAdd}
        className="w-full border-2 border-dashed border-violet-300 text-violet-600 rounded-xl py-3 text-sm font-medium hover:border-violet-500 hover:bg-violet-50 transition-colors"
      >
        + Adicionar tipo de conteúdo
      </button>
    </div>
  )
}
