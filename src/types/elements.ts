export type ElementType = 'sticker' | 'photo' | 'text' | 'washi' | 'shape'

export interface CanvasElement {
  id: string
  type: ElementType
  // Position as % of canvas width/height (0–100). Percentages avoid re-saving
  // when the canvas is rendered at different screen sizes.
  x: number
  y: number
  width: number
  height: number
  rotation: number   // degrees, clockwise
  zIndex: number
  opacity: number    // 0–1, default 1

  // ── sticker / photo / washi / shape ──
  assetUrl?: string  // absolute URL or data URL
  assetId?: string   // references stickers.id or user_stickers.id

  // ── photo only ──
  objectFit?: 'cover' | 'contain'

  // ── text only ──
  text?: string
  fontFamily?: string
  fontSize?: number       // in pt, relative to a 750-unit canvas height
  fontColor?: string      // hex
  textAlign?: 'left' | 'center' | 'right'
  bold?: boolean
  italic?: boolean
  backgroundColor?: string  // text box background; undefined = transparent
  borderRadius?: number     // px

  // ── washi / shape ──
  tint?: string   // CSS color overlay (for recoloring washi tape strips)
}

export type TemplateZoneHint = 'photo' | 'journaling' | 'sticker' | 'decoration' | 'any'

export interface TemplateZone {
  id: string
  label: string
  hint: TemplateZoneHint
  x: number       // % of canvas
  y: number
  width: number
  height: number
}

export interface TemplateLayout {
  zones: TemplateZone[]
  backgroundColor?: string
  backgroundPattern?: 'plain' | 'dots' | 'lines' | 'grid'
}

export interface Template {
  id: string
  name: string
  description?: string
  layout_json: TemplateLayout
  thumbnail_url?: string
  is_system: boolean
  sort_order: number
}

export const MOOD_OPTIONS = [
  { value: 'happy',     label: 'Happy',     emoji: '😊' },
  { value: 'excited',   label: 'Excited',   emoji: '🤩' },
  { value: 'grateful',  label: 'Grateful',  emoji: '🙏' },
  { value: 'calm',      label: 'Calm',      emoji: '😌' },
  { value: 'inspired',  label: 'Inspired',  emoji: '✨' },
  { value: 'nostalgic', label: 'Nostalgic', emoji: '🌅' },
  { value: 'tired',     label: 'Tired',     emoji: '😴' },
  { value: 'anxious',   label: 'Anxious',   emoji: '😰' },
  { value: 'sad',       label: 'Sad',       emoji: '😢' },
  { value: 'angry',     label: 'Angry',     emoji: '😤' },
] as const

export type MoodValue = typeof MOOD_OPTIONS[number]['value']

export const FONT_OPTIONS = [
  { label: 'Sans', value: 'system-ui, sans-serif' },
  { label: 'Serif', value: 'Georgia, serif' },
  { label: 'Mono', value: 'ui-monospace, monospace' },
  { label: 'Script', value: '"Brush Script MT", cursive' },
]

// Washi tape strip assets: repeating horizontal strips in different patterns
export const WASHI_ASSETS = [
  { id: 'washi-pink-dots',    label: 'Pink Dots',     color: '#f9a8d4', pattern: 'dots' },
  { id: 'washi-mint-stripes', label: 'Mint Stripes',  color: '#86efac', pattern: 'stripes' },
  { id: 'washi-cream-floral', label: 'Cream Floral',  color: '#fde68a', pattern: 'floral' },
  { id: 'washi-lavender',     label: 'Lavender',      color: '#c4b5fd', pattern: 'solid' },
  { id: 'washi-kraft',        label: 'Kraft',         color: '#d4a96a', pattern: 'solid' },
  { id: 'washi-blue-stars',   label: 'Blue Stars',    color: '#93c5fd', pattern: 'stars' },
]

// Decorative shapes (CSS-drawn, no external assets needed)
export const SHAPE_ASSETS = [
  { id: 'shape-star',    label: 'Star',    shape: 'star' },
  { id: 'shape-heart',   label: 'Heart',   shape: 'heart' },
  { id: 'shape-circle',  label: 'Circle',  shape: 'circle' },
  { id: 'shape-diamond', label: 'Diamond', shape: 'diamond' },
  { id: 'shape-banner',  label: 'Banner',  shape: 'banner' },
]
