'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Template } from '@/types/elements'
import { todayISO } from '@/lib/utils'
import TemplatePreview from './TemplatePreview'

interface Props {
  templates: Template[]
  journalId: string
  userId: string
}

const BG_PATTERN_CLASSES: Record<string, string> = {
  plain: '',
  dots: 'bg-pattern-dots',
  lines: 'bg-pattern-lines',
  grid: 'bg-pattern-grid',
}

export default function TemplatePicker({ templates, journalId, userId }: Props) {
  const router = useRouter()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  async function handleCreate() {
    if (!selectedId) return
    setCreating(true)

    const supabase = createClient()
    const { data, error } = await supabase
      .from('journal_entries')
      .insert({
        journal_id: journalId,
        user_id: userId,
        template_id: selectedId,
        date: todayISO(),
        elements_json: [],
      })
      .select('id')
      .single()

    if (error || !data) {
      setCreating(false)
      return
    }

    // Increment entry count (best-effort, ignore failures)
    await supabase.rpc('increment_entry_count' as never)

    router.push(`/journal/${data.id}`)
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 mb-6">
        {templates.map(template => {
          const layout = template.layout_json
          const patternClass = BG_PATTERN_CLASSES[layout.backgroundPattern ?? 'plain']

          return (
            <button
              key={template.id}
              onClick={() => setSelectedId(template.id)}
              className={[
                'relative rounded-xl border-2 overflow-hidden text-left transition-all',
                selectedId === template.id
                  ? 'border-blush-400 shadow-md shadow-blush-100'
                  : 'border-gray-100 hover:border-blush-200',
              ].join(' ')}
            >
              {/* Preview: aspect-ratio 3/4 */}
              <div
                className={['aspect-[3/4] relative w-full', patternClass].join(' ')}
                style={{ backgroundColor: layout.backgroundColor ?? '#fdfaf6' }}
              >
                <TemplatePreview zones={layout.zones} />
              </div>

              {/* Label */}
              <div className="px-2 py-1.5 bg-white">
                <p className="text-xs font-medium text-gray-700 truncate">{template.name}</p>
                {template.description && (
                  <p className="text-[10px] text-gray-400 truncate">{template.description}</p>
                )}
              </div>

              {/* Selected checkmark */}
              {selectedId === template.id && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-blush-400 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          )
        })}
      </div>

      <button
        onClick={handleCreate}
        disabled={!selectedId || creating}
        className="w-full py-3 bg-blush-400 hover:bg-blush-500 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {creating ? 'Creating…' : 'Start this layout'}
      </button>
    </div>
  )
}
