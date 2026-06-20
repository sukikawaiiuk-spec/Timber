import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="min-h-screen flex flex-col">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-blush-100 px-4 h-14 flex items-center justify-between">
        <Link href="/journal" className="text-lg font-bold text-gray-800 tracking-tight">
          Timber
        </Link>
        <nav className="flex items-center gap-3">
          <Link
            href="/journal/new"
            className="inline-flex items-center gap-1.5 bg-blush-400 hover:bg-blush-500 text-white text-sm font-medium px-3 py-1.5 rounded-full transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New
          </Link>
          <Link href="/settings" className="text-gray-500 hover:text-gray-700 p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}
