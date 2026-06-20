'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useEditorStore } from '@/lib/store/editorStore'
import { useAutosave } from '@/lib/hooks/useAutosave'
import EditorCanvas from './EditorCanvas'
import EditorTray from './EditorTray'
import type { CanvasElement, Template } from '@/types/elements'
import { MOOD_OPTIONS } from '@/types/elements'

interface Props {
  entry: {
    id: string
    date: string
    title: string | null
    mood: string | null
    tags: string[]
  }
  template: Template
  initialElements: CanvasElement[]
}

export default function EditorShell({ entry, template, initialElements }: Props) {
  const router = useRouter()
  const { init, isDirty, isSaving, undo, redo, history, future } = useEditorStore()
  const [showMeta, setShowMeta] = useState(false)
  const [title, setTitle] = useState(entry.title ?? '')
  const [mood, setMood] = useState(entry.mood ?? '')
  const [tagInput, setTagInput] = useState(entry.tags?.join(', ') ?? '')
  const [deleting, setDeleting] = useState(false)

  useAutosave()

  useEffect(() => {
    init(entry.id, template, initialElements)
  }, [entry.id, template, initialElements, init])

  async function saveMetadata() {
    const supabase = createClient()
    const tags = tagInput.split(',').map(t => t.trim()).filter(Boolean)
    await supabase
      .from('journal_entries')
      .update({ title: title || null, mood: mood || null, tags })
      .eq('id', entry.id)
    setShowMeta(false)
  }

  async function handleDelete() {
    if (!confirm('Delete this entry? This cannot be undone.')) return
    setDeleting(true)
    const supabase = createClient()
    await supabase.from('journal_entries').delete().eq('id', entry.id)
    router.push('/journal')
  }

  const moodEmoji = MOOD_OPTIONS.find(m => m.value === mood)?.emoji

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* Editor toolbar */}
      <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-gray-100 gap-2 flex-shrink-0">
        <button onClick={() => router.push('/journal')} className="p-1.5 text-gray-500 hover:text-gray-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={() => setShowMeta(true)}
          className="flex-1 text-left px-2"
        >
          <div className="flex items-center gap-1.5">
            {moodEmoji && <span className="text-sm">{moodEmoji}</span>}
            <span className="text-sm font-medium text-gray-700 truncate">
              {title || new Date(entry.date + 'T00:00:00').toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
              })}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30"
            title="Undo (Ctrl+Z)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </button>

          <button
            onClick={redo}
            disabled={future.length === 0}
            className="p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30"
            title="Redo (Ctrl+Shift+Z)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10H11a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
            </svg>
          </button>

          <div className="ml-1 px-2 py-1 rounded-full text-xs font-medium">
            {isSaving ? (
              <span className="text-amber-500">Saving…</span>
            ) : isDirty ? (
              <span className="text-gray-400">Unsaved</span>
            ) : (
              <span className="text-green-500">Saved</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden bg-gray-100">
        <EditorCanvas template={template} />
      </div>

      <EditorTray entryId={entry.id} />

      {showMeta && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-t-2xl p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">Entry details</h3>
              <button onClick={() => setShowMeta(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1 block">Title</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Optional title for this entry"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">Mood</label>
                <div className="flex flex-wrap gap-2">
                  {MOOD_OPTIONS.map(m => (
                    <button
                      key={m.value}
                      onClick={() => setMood(mood === m.value ? '' : m.value)}
                      className={[
                        'flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border transition-colors',
                        mood === m.value
                          ? 'bg-blush-400 border-blush-400 text-white'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-blush-300',
                      ].join(' ')}
                    >
                      <span>{m.emoji}</span>
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1 block">Tags</label>
                <input
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  placeholder="travel, family, gratitude (comma-separated)"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={saveMetadata}
                  className="flex-1 py-2.5 bg-blush-400 hover:bg-blush-500 text-white font-medium rounded-xl text-sm transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-4 py-2.5 text-red-500 hover:text-red-600 font-medium text-sm disabled:opacity-50"
                >
                  Delete entry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
