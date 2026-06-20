'use client'

import { useRef, useCallback, useEffect } from 'react'
import Moveable from 'react-moveable'
import { useEditorStore } from '@/lib/store/editorStore'
import CanvasElementRenderer from './CanvasElementRenderer'
import type { Template } from '@/types/elements'

const BG_PATTERN_CLASSES: Record<string, string> = {
  plain: '',
  dots: 'bg-pattern-dots',
  lines: 'bg-pattern-lines',
  grid: 'bg-pattern-grid',
}

export default function EditorCanvas({ template }: { template: Template }) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const moveableRef = useRef<Moveable | null>(null)
  const selectedElRef = useRef<HTMLElement | null>(null)

  const { elements, selectedId, selectElement, updateElement, deleteElement } =
    useEditorStore()

  const layout = template.layout_json
  const patternClass = BG_PATTERN_CLASSES[layout.backgroundPattern ?? 'plain']

  // Register selected element's DOM node
  const registerSelectedRef = useCallback((el: HTMLElement | null) => {
    selectedElRef.current = el
  }, [])

  // Keyboard: Delete/Backspace to remove element, Escape to deselect
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        deleteElement(selectedId)
      }
      if (e.key === 'Escape') selectElement(null)
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault()
        if (e.shiftKey) useEditorStore.getState().redo()
        else useEditorStore.getState().undo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, deleteElement, selectElement])

  return (
    <div className="h-full flex items-start justify-center py-4 px-3 overflow-auto canvas-container">
      {/* Canvas wrapper – max 480px wide, 3:4 aspect ratio */}
      <div className="relative w-full" style={{ maxWidth: 480 }}>
        <div
          ref={canvasRef}
          className={['relative overflow-hidden rounded-xl shadow-lg select-none', patternClass].join(' ')}
          style={{
            aspectRatio: '3 / 4',
            backgroundColor: layout.backgroundColor ?? '#fdfaf6',
          }}
          onClick={() => selectElement(null)}
        >
          {/* Zone guides (shown when no elements are selected) */}
          {elements.length === 0 && layout.zones.map(zone => (
            <div
              key={zone.id}
              className="absolute border border-dashed border-gray-200 rounded-sm flex items-center justify-center pointer-events-none"
              style={{
                left: `${zone.x}%`,
                top: `${zone.y}%`,
                width: `${zone.width}%`,
                height: `${zone.height}%`,
              }}
            >
              <span className="text-[10px] text-gray-300 select-none">{zone.label}</span>
            </div>
          ))}

          {/* Elements */}
          {[...elements]
            .sort((a, b) => a.zIndex - b.zIndex)
            .map(el => (
              <CanvasElementRenderer
                key={el.id}
                element={el}
                isSelected={el.id === selectedId}
                onSelect={e => {
                  e.stopPropagation()
                  selectElement(el.id)
                }}
                onRegisterRef={el.id === selectedId ? registerSelectedRef : () => {}}
              />
            ))}

          {/* Moveable handles for selected element */}
          {selectedId && selectedElRef.current && canvasRef.current && (
            <Moveable
              ref={moveableRef}
              target={selectedElRef.current}
              container={canvasRef.current}
              draggable
              resizable
              rotatable
              keepRatio={false}
              rotationPosition="top"
              throttleDrag={0}
              throttleRotate={1}
              renderDirections={['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se']}
              onDragStart={({ set }) => {
                const el = elements.find(e => e.id === selectedId)!
                set([el.x, el.y])
              }}
              onDrag={({ target, beforeTranslate }) => {
                const canvas = canvasRef.current!
                const pctX = (beforeTranslate[0] / canvas.offsetWidth) * 100
                const pctY = (beforeTranslate[1] / canvas.offsetHeight) * 100
                target.style.left = `${pctX}%`
                target.style.top = `${pctY}%`
              }}
              onDragEnd={({ target }) => {
                const canvas = canvasRef.current!
                const rect = target.getBoundingClientRect()
                const canvasRect = canvas.getBoundingClientRect()
                updateElement(selectedId, {
                  x: ((rect.left - canvasRect.left) / canvasRect.width) * 100,
                  y: ((rect.top - canvasRect.top) / canvasRect.height) * 100,
                })
              }}
              onResizeStart={({ setOrigin, set }) => {
                setOrigin(['%', '%'])
                const el = elements.find(e => e.id === selectedId)!
                set([el.width, el.height])
              }}
              onResize={({ target, width, height, drag }) => {
                const canvas = canvasRef.current!
                const pctW = (width / canvas.offsetWidth) * 100
                const pctH = (height / canvas.offsetHeight) * 100
                const pctX = (drag.beforeTranslate[0] / canvas.offsetWidth) * 100
                const pctY = (drag.beforeTranslate[1] / canvas.offsetHeight) * 100
                target.style.width = `${pctW}%`
                target.style.height = `${pctH}%`
                target.style.left = `${pctX}%`
                target.style.top = `${pctY}%`
              }}
              onResizeEnd={({ target }) => {
                const canvas = canvasRef.current!
                const rect = target.getBoundingClientRect()
                const canvasRect = canvas.getBoundingClientRect()
                updateElement(selectedId, {
                  x: ((rect.left - canvasRect.left) / canvasRect.width) * 100,
                  y: ((rect.top - canvasRect.top) / canvasRect.height) * 100,
                  width: (rect.width / canvasRect.width) * 100,
                  height: (rect.height / canvasRect.height) * 100,
                })
              }}
              onRotateEnd={({ lastEvent }) => {
                if (!lastEvent) return
                updateElement(selectedId, { rotation: lastEvent.rotation })
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
