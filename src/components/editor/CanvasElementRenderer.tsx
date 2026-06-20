'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { useEditorStore } from '@/lib/store/editorStore'
import type { CanvasElement } from '@/types/elements'
import { WASHI_ASSETS } from '@/types/elements'

interface Props {
  element: CanvasElement
  isSelected: boolean
  onSelect: (e: React.MouseEvent | React.TouchEvent) => void
  onRegisterRef: (el: HTMLElement | null) => void
}

const WASHI_PATTERN_CLASS: Record<string, string> = {
  dots:    'washi-dots',
  stripes: 'washi-stripes',
  solid:   '',
  floral:  '',
  stars:   '',
}

export default function CanvasElementRenderer({ element, isSelected, onSelect, onRegisterRef }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const { deleteElement, updateElement, bringForward, sendBackward } = useEditorStore()

  function setRef(el: HTMLDivElement | null) {
    (ref as React.MutableRefObject<HTMLDivElement | null>).current = el
    onRegisterRef(el)
  }

  const commonStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${element.x}%`,
    top: `${element.y}%`,
    width: `${element.width}%`,
    height: `${element.height}%`,
    transform: `rotate(${element.rotation}deg)`,
    transformOrigin: 'center',
    opacity: element.opacity ?? 1,
    zIndex: element.zIndex,
    cursor: 'grab',
    userSelect: 'none',
    touchAction: 'none',
  }

  return (
    <>
      <div
        ref={setRef}
        style={commonStyle}
        onClick={onSelect}
        onTouchStart={onSelect}
      >
        {/* Render based on type */}
        {(element.type === 'sticker' || element.type === 'photo') && element.assetUrl && (
          <div className="w-full h-full relative overflow-hidden" style={{ borderRadius: element.borderRadius ?? 0 }}>
            <Image
              src={element.assetUrl}
              alt=""
              fill
              className="object-contain pointer-events-none"
              style={{ objectFit: element.type === 'photo' ? (element.objectFit ?? 'cover') : 'contain' }}
              unoptimized={element.assetUrl.startsWith('data:')}
            />
          </div>
        )}

        {element.type === 'text' && (
          <div
            className="w-full h-full flex items-start overflow-hidden"
            style={{
              backgroundColor: element.backgroundColor ?? 'transparent',
              borderRadius: element.borderRadius ?? 4,
              padding: '4px 6px',
            }}
          >
            <p
              style={{
                fontFamily: element.fontFamily ?? 'system-ui, sans-serif',
                fontSize: `${element.fontSize ?? 14}px`,
                color: element.fontColor ?? '#1a1a1a',
                textAlign: element.textAlign ?? 'left',
                fontWeight: element.bold ? 700 : 400,
                fontStyle: element.italic ? 'italic' : 'normal',
                width: '100%',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {element.text || 'Tap to edit'}
            </p>
          </div>
        )}

        {element.type === 'washi' && (
          <WashiElement element={element} />
        )}

        {element.type === 'shape' && (
          <ShapeElement element={element} />
        )}

        {/* Selection ring */}
        {isSelected && (
          <div className="absolute inset-0 ring-2 ring-blush-400 ring-offset-1 rounded-sm pointer-events-none" />
        )}
      </div>

      {/* Floating context controls for selected element */}
      {isSelected && (
        <ElementControls
          element={element}
          onDelete={() => deleteElement(element.id)}
          onBringForward={() => bringForward(element.id)}
          onSendBackward={() => sendBackward(element.id)}
          onUpdateText={(text) => updateElement(element.id, { text })}
        />
      )}
    </>
  )
}

function WashiElement({ element }: { element: CanvasElement }) {
  const asset = WASHI_ASSETS.find(w => w.id === element.assetId)
  const color = element.tint ?? asset?.color ?? '#f9a8d4'
  const patternClass = asset ? WASHI_PATTERN_CLASS[asset.pattern] ?? '' : ''

  return (
    <div
      className={['w-full h-full relative', patternClass].join(' ')}
      style={{
        backgroundColor: color,
        opacity: 0.85,
        borderRadius: 2,
      }}
    />
  )
}

function ShapeElement({ element }: { element: CanvasElement }) {
  const color = element.tint ?? '#f9a8d4'

  if (element.assetId === 'shape-circle') {
    return (
      <div className="w-full h-full rounded-full" style={{ backgroundColor: color }} />
    )
  }

  if (element.assetId === 'shape-heart') {
    return (
      <svg viewBox="0 0 100 90" className="w-full h-full">
        <path
          d="M50 85 L10 40 C0 20 15 0 35 0 C43 0 50 5 50 5 C50 5 57 0 65 0 C85 0 100 20 90 40 Z"
          fill={color}
        />
      </svg>
    )
  }

  if (element.assetId === 'shape-star') {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <polygon
          points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35"
          fill={color}
        />
      </svg>
    )
  }

  if (element.assetId === 'shape-diamond') {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <polygon points="50,5 95,50 50,95 5,50" fill={color} />
      </svg>
    )
  }

  if (element.assetId === 'shape-banner') {
    return (
      <svg viewBox="0 0 200 60" className="w-full h-full">
        <path d="M0 10 L190 10 L200 30 L190 50 L0 50 L10 30 Z" fill={color} />
      </svg>
    )
  }

  return <div className="w-full h-full" style={{ backgroundColor: color }} />
}

interface ControlsProps {
  element: CanvasElement
  onDelete: () => void
  onBringForward: () => void
  onSendBackward: () => void
  onUpdateText: (text: string) => void
}

function ElementControls({ element, onDelete, onBringForward, onSendBackward, onUpdateText }: ControlsProps) {
  return (
    <div
      className="absolute z-[999] flex items-center gap-1 bg-white rounded-full shadow-md border border-gray-100 px-1.5 py-1"
      style={{
        bottom: `calc(${100 - element.y}% + 4px)`,
        left: `${element.x}%`,
      }}
      onClick={e => e.stopPropagation()}
    >
      {/* Layer controls */}
      <button
        onClick={onSendBackward}
        className="p-1 text-gray-500 hover:text-gray-800 rounded"
        title="Send backward"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <button
        onClick={onBringForward}
        className="p-1 text-gray-500 hover:text-gray-800 rounded"
        title="Bring forward"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>

      {/* Text edit (only for text elements) */}
      {element.type === 'text' && (
        <button
          onClick={() => {
            const text = prompt('Edit text:', element.text ?? '')
            if (text !== null) onUpdateText(text)
          }}
          className="p-1 text-gray-500 hover:text-blush-500 rounded"
          title="Edit text"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
      )}

      {/* Delete */}
      <button
        onClick={onDelete}
        className="p-1 text-red-400 hover:text-red-600 rounded"
        title="Delete element"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  )
}
