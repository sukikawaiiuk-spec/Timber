import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TemplatePicker from '@/components/editor/TemplatePicker'
import type { Template, TemplateLayout } from '@/types/elements'
import type { Database } from '@/types/database'

type TemplateRow = Database['public']['Tables']['templates']['Row']

export default async function NewEntryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: journalData } = await supabase
    .from('journals')
    .select('id')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .single()

  if (!journalData?.id) {
    return <div className="p-8 text-center text-gray-400">Error loading journal. Please refresh.</div>
  }

  const { data: templatesData } = await supabase
    .from('templates')
    .select('*')
    .or(`is_system.eq.true,created_by.eq.${user.id}`)
    .order('sort_order', { ascending: true })

  const templates: Template[] = ((templatesData ?? []) as TemplateRow[]).map(t => ({
    id: t.id,
    name: t.name,
    description: t.description ?? undefined,
    layout_json: t.layout_json as unknown as TemplateLayout,
    thumbnail_url: t.thumbnail_url ?? undefined,
    is_system: t.is_system,
    sort_order: t.sort_order,
  }))

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold text-gray-800 mb-1">New entry</h1>
      <p className="text-sm text-gray-400 mb-6">Choose a layout to get started</p>

      <TemplatePicker
        templates={templates}
        journalId={journalData.id as string}
        userId={user.id}
      />
    </div>
  )
}
