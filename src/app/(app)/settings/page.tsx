'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/types/database'

type ProfileRow = Database['public']['Tables']['profiles']['Row']

export default function SettingsPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<ProfileRow | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      if (data) {
        const row = data as ProfileRow
        setProfile(row)
        setDisplayName(row.display_name ?? '')
      }
    })
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase
      .from('profiles')
      .update({ display_name: displayName })
      .eq('id', user.id)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold text-gray-800 mb-6">Settings</h1>

      <div className="bg-white rounded-2xl border border-blush-100 p-6 mb-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Profile</h2>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Display name</label>
            <input
              type="text"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blush-400 hover:bg-blush-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60"
          >
            {saved ? 'Saved!' : saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>

      {profile && (
        <div className="bg-white rounded-2xl border border-blush-100 p-6 mb-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Plan</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700 capitalize">{profile.subscription_tier}</span>
            <span className="text-xs bg-blush-100 text-blush-500 px-2 py-0.5 rounded-full font-medium">
              {profile.subscription_tier === 'free' ? 'Free' : 'Active'}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">{profile.entry_count} entries created</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-blush-100 p-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Account</h2>
        <button
          onClick={handleSignOut}
          className="text-sm text-red-500 hover:text-red-600 font-medium"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}
