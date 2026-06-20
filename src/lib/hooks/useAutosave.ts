'use client'

import { useEffect, useCallback } from 'react'
import { useDebounce } from 'use-debounce'
import { createClient } from '@/lib/supabase/client'
import { useEditorStore } from '@/lib/store/editorStore'

const DEBOUNCE_MS = 1500

export function useAutosave() {
  const { entryId, elements, isDirty, markSaving, markSaved } = useEditorStore()
  const [debouncedElements] = useDebounce(elements, DEBOUNCE_MS)

  const save = useCallback(async () => {
    if (!entryId || !isDirty) return
    markSaving()
    const supabase = createClient()
    await supabase
      .from('journal_entries')
      .update({ elements_json: debouncedElements })
      .eq('id', entryId)
    markSaved()
  }, [entryId, isDirty, debouncedElements, markSaving, markSaved])

  useEffect(() => {
    if (isDirty) save()
  }, [debouncedElements, isDirty, save])
}
