import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import EditorShell from '@/components/editor/EditorShell'
import type { CanvasElement, Template, TemplateLayout } from '@/types/elements'
import type { Database } from '@/types/database'

type EntryRow    = Database['public']['Tables']['journal_entries']['Row']
type TemplateRow = Database['public']['Tables']['templates']['Row']

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditorPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: entryData, error } = await supabase
    .from('journal_entries')
    .select('id, date, title, mood, tags, elements_json, template_id')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !entryData) redirect('/journal')

  const entry = entryData as EntryRow

  let template: Template | null = null
  if (entry.template_id) {
    const { data: tmplData } = await supabase
      .from('templates')
      .select('*')
      .eq('id', entry.template_id)
      .single()

    const tmpl = tmplData as TemplateRow | null
    if (tmpl) {
      template = {
        id: tmpl.id,
        name: tmpl.name,
        description: tmpl.description ?? undefined,
        layout_json: tmpl.layout_json as unknown as TemplateLayout,
        thumbnail_url: tmpl.thumbnail_url ?? undefined,
        is_system: tmpl.is_system,
        sort_order: tmpl.sort_order,
      }
    }
  }

  if (!template) redirect('/journal')

  return (
    <EditorShell
      entry={{
        id: entry.id,
        date: entry.date,
        title: entry.title,
        mood: entry.mood,
        tags: entry.tags,
      }}
      template={template}
      initialElements={(entry.elements_json as unknown as CanvasElement[]) ?? []}
    />
  )
}
