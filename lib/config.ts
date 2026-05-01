// lib/config.ts
import type { Config, ContentType } from '@/types'
import defaultConfig from '@/config/sinapticos.config.json'

const STORAGE_KEY = 'podcast-strategy-config'

export function loadConfig(): Config {
  if (typeof window === 'undefined') return defaultConfig as Config

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as Config
  } catch {
    // localStorage indisponível ou JSON inválido — usa default
  }

  return defaultConfig as Config
}

export function saveConfig(config: Config): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
}

export function resetConfig(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
}

export function updateContentType(config: Config, updated: ContentType): Config {
  return {
    ...config,
    content_types: config.content_types.map(ct =>
      ct.id === updated.id ? updated : ct
    ),
  }
}

export function addContentType(config: Config, newType: ContentType): Config {
  return {
    ...config,
    content_types: [...config.content_types, newType],
  }
}

export function removeContentType(config: Config, typeId: string): Config {
  return {
    ...config,
    content_types: config.content_types.filter(ct => ct.id !== typeId),
  }
}
