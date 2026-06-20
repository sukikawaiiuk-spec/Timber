import type { TemplateZone } from '@/types/elements'

const HINT_COLORS: Record<string, string> = {
  photo:      'bg-blue-100 border-blue-200',
  journaling: 'bg-amber-50 border-amber-200',
  sticker:    'bg-pink-50 border-pink-200',
  decoration: 'bg-purple-50 border-purple-200',
  any:        'bg-gray-100 border-gray-200',
}

const HINT_ICONS: Record<string, string> = {
  photo:      '🖼',
  journaling: '✏️',
  sticker:    '⭐',
  decoration: '✨',
  any:        '□',
}

export default function TemplatePreview({ zones }: { zones: TemplateZone[] }) {
  return (
    <>
      {zones.map(zone => (
        <div
          key={zone.id}
          className={[
            'absolute border rounded-sm flex items-center justify-center',
            HINT_COLORS[zone.hint] ?? HINT_COLORS.any,
          ].join(' ')}
          style={{
            left: `${zone.x}%`,
            top: `${zone.y}%`,
            width: `${zone.width}%`,
            height: `${zone.height}%`,
          }}
        >
          <span className="text-[8px] opacity-60 select-none">
            {HINT_ICONS[zone.hint]}
          </span>
        </div>
      ))}
    </>
  )
}
