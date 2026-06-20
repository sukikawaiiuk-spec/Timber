'use client'

import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { CanvasElement, Template } from '@/types/elements'

const HISTORY_LIMIT = 50

interface EditorState {
  entryId: string | null
  template: Template | null
  elements: CanvasElement[]
  selectedId: string | null
  isDirty: boolean
  isSaving: boolean
  history: CanvasElement[][]   // past snapshots (undo stack)
  future: CanvasElement[][]    // future snapshots (redo stack)
}

interface EditorActions {
  init: (entryId: string, template: Template, elements: CanvasElement[]) => void
  addElement: (el: Omit<CanvasElement, 'id' | 'zIndex'>) => void
  updateElement: (id: string, patch: Partial<CanvasElement>) => void
  deleteElement: (id: string) => void
  selectElement: (id: string | null) => void
  bringForward: (id: string) => void
  sendBackward: (id: string) => void
  undo: () => void
  redo: () => void
  markSaving: () => void
  markSaved: () => void
  reset: () => void
}

function snapshot(elements: CanvasElement[]): CanvasElement[] {
  return elements.map(el => ({ ...el }))
}

function pushHistory(
  history: CanvasElement[][],
  current: CanvasElement[]
): CanvasElement[][] {
  const next = [...history, snapshot(current)]
  return next.length > HISTORY_LIMIT ? next.slice(next.length - HISTORY_LIMIT) : next
}

const INITIAL: EditorState = {
  entryId: null,
  template: null,
  elements: [],
  selectedId: null,
  isDirty: false,
  isSaving: false,
  history: [],
  future: [],
}

export const useEditorStore = create<EditorState & EditorActions>((set, get) => ({
  ...INITIAL,

  init(entryId, template, elements) {
    set({ entryId, template, elements, selectedId: null, isDirty: false, history: [], future: [] })
  },

  addElement(el) {
    const { elements } = get()
    const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0)
    const newEl: CanvasElement = { ...el, id: nanoid(), zIndex: maxZ + 1 }
    set(s => ({
      elements: [...s.elements, newEl],
      selectedId: newEl.id,
      isDirty: true,
      history: pushHistory(s.history, s.elements),
      future: [],
    }))
  },

  updateElement(id, patch) {
    set(s => ({
      elements: s.elements.map(el => el.id === id ? { ...el, ...patch } : el),
      isDirty: true,
      history: pushHistory(s.history, s.elements),
      future: [],
    }))
  },

  deleteElement(id) {
    set(s => ({
      elements: s.elements.filter(el => el.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
      isDirty: true,
      history: pushHistory(s.history, s.elements),
      future: [],
    }))
  },

  selectElement(id) {
    set({ selectedId: id })
  },

  bringForward(id) {
    const { elements } = get()
    const el = elements.find(e => e.id === id)
    if (!el) return
    const above = elements.filter(e => e.zIndex > el.zIndex)
    if (above.length === 0) return
    const next = Math.min(...above.map(e => e.zIndex))
    set(s => ({
      elements: s.elements.map(e =>
        e.id === id ? { ...e, zIndex: next }
        : e.zIndex === next ? { ...e, zIndex: el.zIndex }
        : e
      ),
      isDirty: true,
    }))
  },

  sendBackward(id) {
    const { elements } = get()
    const el = elements.find(e => e.id === id)
    if (!el) return
    const below = elements.filter(e => e.zIndex < el.zIndex)
    if (below.length === 0) return
    const prev = Math.max(...below.map(e => e.zIndex))
    set(s => ({
      elements: s.elements.map(e =>
        e.id === id ? { ...e, zIndex: prev }
        : e.zIndex === prev ? { ...e, zIndex: el.zIndex }
        : e
      ),
      isDirty: true,
    }))
  },

  undo() {
    const { history, elements } = get()
    if (history.length === 0) return
    const prev = history[history.length - 1]
    set(s => ({
      elements: prev,
      history: s.history.slice(0, -1),
      future: [snapshot(elements), ...s.future],
      isDirty: true,
    }))
  },

  redo() {
    const { future, elements } = get()
    if (future.length === 0) return
    const next = future[0]
    set(s => ({
      elements: next,
      future: s.future.slice(1),
      history: pushHistory(s.history, elements),
      isDirty: true,
    }))
  },

  markSaving() { set({ isSaving: true }) },
  markSaved()  { set({ isSaving: false, isDirty: false }) },
  reset()      { set(INITIAL) },
}))
