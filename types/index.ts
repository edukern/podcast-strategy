// types/index.ts

export interface Host {
  name: string
  role: string
}

export interface PodcastConfig {
  name: string
  niche: string
  hosts: Host[]
  tone: string
  language: string
}

export interface ContentTypeDuration {
  min: number
  max: number
}

export interface ContentTypeSlides {
  min: number
  max: number
}

export interface ContentType {
  id: string
  name: string
  enabled: boolean
  platforms: string[]
  duration?: ContentTypeDuration
  slides?: ContentTypeSlides
  count: number
  description: string
  best_practices: string[]
  output_includes: string[]
}

export interface PodcastDefaults {
  hashtags: string[]
  cta: string
}

export interface Config {
  podcast: PodcastConfig
  content_types: ContentType[]
  defaults: PodcastDefaults
}

export interface SRTSegment {
  index: number
  start: string       // "00:01:30,500"
  end: string
  startSeconds: number
  endSeconds: number
  text: string
}

export interface ContentMoment {
  type_id: string
  title: string
  start: string
  end: string
  startSeconds: number
  endSeconds: number
  justification: string
}

export interface KineticLine {
  text: string
  timing_hint: string
}

export interface CarouselSlide {
  slide_number: number
  title: string
  body: string
}

export interface ProductionPackage {
  moment: ContentMoment
  content_type: ContentType
  timestamps: { start: string; end: string }
  transcript: string
  kinetic_script?: KineticLine[]
  cut_instructions?: string
  slides?: CarouselSlide[]
  title_suggestions?: string[]
  description?: string
  thumbnail_concept?: string
  caption: string
  hashtags: string[]
  editing_notes?: string
}

export type AppState = 'idle' | 'analyzing' | 'generating' | 'done' | 'error'

export interface GenerationProgress {
  stage: 1 | 2
  current: number
  total: number
  currentTitle?: string
}

export interface SSEEvent {
  type: 'start' | 'progress' | 'package' | 'complete' | 'error'
  total?: number
  current?: number
  title?: string
  package?: ProductionPackage
  error?: string
}
