// components/ContentTypeEditor.tsx
'use client'
import { useState } from 'react'
import type { ContentType } from '@/types'

interface Props {
  contentType: ContentType
  onSave: (updated: ContentType) => void
  onDelete: () => void
}

export function ContentTypeEditor({ contentType, onSave, onDelete }: Props) {
  const [ct, setCt] = useState<ContentType>(contentType)
  const [open, setOpen] = useState(false)
  const [newPractice, setNewPractice] = useState('')

  const save = () => {
    onSave(ct)
    setOpen(false)
  }

  const addPractice = () => {
    if (!newPractice.trim()) return
    setCt(prev => ({ ...prev, best_practices: [...prev.best_practices, newPractice.trim()] }))
    setNewPractice('')
  }

  const removePractice = (i: number) => {
    setCt(prev => ({
      ...prev,
      best_practices: prev.best_practices.filter((_, idx) => idx !== i),
    }))
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 p-4">
        <button
          onClick={() => onSave({ ...contentType, enabled: !contentType.enabled })}
          className={`w-11 h-6 rounded-full transition-colors shrink-0 ${
            ct.enabled ? 'bg-violet-600' : 'bg-gray-300'
          }`}
        />
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-800">{ct.name}</p>
          <p className="text-xs text-gray-400 truncate">
            {ct.platforms.join(', ')} · {ct.count} por episódio
          </p>
        </div>
        <button
          onClick={() => setOpen(o => !o)}
          className="text-sm text-gray-400 hover:text-violet-600 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-violet-300"
        >
          {open ? 'Fechar' : '✏️ Editar'}
        </button>
      </div>

      {open && (
        <div className="border-t border-gray-100 p-4 space-y-4 bg-gray-50">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">Nome</label>
              <input
                value={ct.name}
                onChange={e => setCt(p => ({ ...p, name: e.target.value }))}
                className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Qtd por episódio</label>
              <input
                type="number"
                value={ct.count}
                onChange={e => setCt(p => ({ ...p, count: Number(e.target.value) }))}
                min={1}
                max={10}
                className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Descrição</label>
            <textarea
              value={ct.description}
              onChange={e => setCt(p => ({ ...p, description: e.target.value }))}
              rows={2}
              className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 block mb-2">Boas Práticas</label>
            <div className="space-y-2">
              {ct.best_practices.map((bp, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <span className="text-xs text-gray-600 flex-1 bg-white border border-gray-200 rounded px-2 py-1">
                    {bp}
                  </span>
                  <button
                    onClick={() => removePractice(i)}
                    className="text-red-400 hover:text-red-600 text-xs px-2"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <input
                value={newPractice}
                onChange={e => setNewPractice(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addPractice()}
                placeholder="Nova boa prática…"
                className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
              />
              <button
                onClick={addPractice}
                className="text-sm bg-violet-100 text-violet-700 px-3 py-1.5 rounded-lg hover:bg-violet-200"
              >
                + Add
              </button>
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button
              onClick={onDelete}
              className="text-xs text-red-400 hover:text-red-600"
            >
              🗑 Remover tipo
            </button>
            <button
              onClick={save}
              className="bg-violet-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-violet-700"
            >
              Salvar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
