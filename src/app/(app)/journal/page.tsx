import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatDate, formatShortDate } from '@/lib/utils'
import { MOOD_OPTIONS } from '@/types/elements'
import type { Database } from '@/types/database'

type EntryPreview = Pick<
  Database['public']['Tables']['journal_entries']['Row'],
  'id' | 'date' | 'title' | 'mood' | 'tags'
>

export default async function JournalPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('journal_entries')
    .select('id, date, title, mood, tags')
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .limit(50)

  const entries: EntryPreview[] = data ?? []
  const moodMap = Object.fromEntries(MOOD_OPTIONS.map(m => [m.value, m]))

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      {entries.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📔</div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Your journal is empty</h2>
          <p className="text-sm text-gray-400 mb-6">Start by creating your first entry</p>
          <Link
            href="/journal/new"
            className="inline-flex items-center gap-2 bg-blush-400 hover:bg-blush-500 text-white font-medium px-5 py-2.5 rounded-full transition-colors text-sm"
          >
            Create first entry
          </Link>
        </div>
      ) : (
        <>
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
          </h2>

          <div className="space-y-3">
            {entries.map(entry => {
              const mood = entry.mood ? moodMap[entry.mood] : null
              return (
                <Link
                  key={entry.id}
                  href={`/journal/${entry.id}`}
                  className="block bg-white rounded-2xl border border-blush-100 p-4 hover:border-blush-300 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-gray-400 font-medium">
                          {formatShortDate(entry.date)}
                        </span>
                        {mood && <span className="text-sm" title={mood.label}>{mood.emoji}</span>}
                      </div>
                      <p className="font-medium text-gray-800 text-sm truncate">
                        {entry.title || formatDate(entry.date)}
                      </p>
                      {entry.tags && entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {entry.tags.slice(0, 3).map((tag: string) => (
                            <span key={tag} className="text-xs bg-blush-50 text-blush-500 px-2 py-0.5 rounded-full">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="text-gray-300 group-hover:text-blush-300 transition-colors flex-shrink-0 mt-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
