// components/SRTUpload.tsx
'use client'
import { useCallback, useState } from 'react'

interface Props {
  onSubmit: (srtContent: string, episodeTitle: string) => void
  isLoading?: boolean
}

export function SRTUpload({ onSubmit, isLoading }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [dragOver, setDragOver] = useState(false)

  const handleFile = useCallback((f: File) => {
    if (!f.name.endsWith('.srt')) {
      alert('Por favor, selecione um arquivo .srt')
      return
    }
    setFile(f)
    if (!title) setTitle(f.name.replace('.srt', ''))
  }, [title])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [handleFile])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !title.trim()) return
    const content = await file.text()
    onSubmit(content, title.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-lg">
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('srt-input')?.click()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
          dragOver ? 'border-violet-400 bg-violet-50' : 'border-gray-300 hover:border-violet-400'
        }`}
      >
        <input
          id="srt-input"
          type="file"
          accept=".srt"
          className="hidden"
          onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        <div className="text-4xl mb-2">📄</div>
        {file ? (
          <p className="text-violet-700 font-medium">{file.name}</p>
        ) : (
          <>
            <p className="font-medium text-gray-700">Arraste o arquivo .srt aqui</p>
            <p className="text-sm text-gray-400 mt-1">ou clique para selecionar</p>
          </>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Título do episódio
        </label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Ex: E01 — Por que travamos no inglês?"
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
          required
        />
      </div>

      <button
        type="submit"
        disabled={!file || !title.trim() || isLoading}
        className="w-full bg-violet-600 text-white rounded-lg py-3 font-medium hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        ✨ Gerar Estratégia de Conteúdo
      </button>
    </form>
  )
}
