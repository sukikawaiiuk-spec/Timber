import { createBrowserClient } from '@supabase/ssr'

// Untyped client — results are cast explicitly at call sites using DB types.
// This avoids fighting the Supabase generic chain when using hand-written types.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
