'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useEditorStore } from '@/lib/store/editorStore'
import Image from 'next/image'
import type { CanvasElement } from '@/types/elements'
import { WASHI_ASSETS, SHAPE_ASSETS, FONT_OPTIONS } from '@/types/elements'

type TrayTab = 'stickers' | 'photos' | 'text' | 'washi' | 'shapes'

interface StickerPack {
  id: string
  name: string
  stickers: { id: string; name: string; url: string }[]
}

interface Props {
  entryId: string
}

function makeBaseElement(): Omit<CanvasElement, 'id' | 'zIndex' | 'type'> {
  return {
    x: 20,
    y: 20,
    width: 25,
    height: 25,
    rotation: 0,
    opacity: 1,
  }
}

export default function EditorTray({ entryId }: Props) {
  const [activeTab, setActiveTab] = useState<TrayTab>('stickers')
  const [open, setOpen] = useState(false)
  const [packs, setPacks] = useState<StickerPack[]>([])
  const [userStickers, setUserStickers] = useState<{ id: string; name: string; url: string }[]>([])
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingSticker, setUploadingSticker] = useState(false)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const stickerInputRef = useRef<HTMLInputElement>(null)

  const { addElement } = useEditorStore()

  useEffect(() => {
    if (!open || activeTab !== 'stickers') return
    const supabase = createClient()
    supabase
      .from('sticker_packs')
      .select('id, name, stickers(id, name, url)')
      .order('sort_order')
      .then(({ data }) => {
        if (data) setPacks(data as StickerPack[])
      })
  }, [open, activeTab])

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase
        .from('user_stickers')
        .select('id, name, url')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .then(({ data }) => { if (data) setUserStickers(data) })
    })
  }, [])

  function addSticker(url: string, id?: string) {
    addElement({
      ...makeBaseElement(),
      type: 'sticker',
      assetUrl: url,
      assetId: id,
    })
    setOpen(false)
  }

  function addText() {
    addElement({
      ...makeBaseElement(),
      type: 'text',
      x: 10,
      y: 35,
      width: 80,
      height: 15,
      text: 'Add your thoughts here...',
      fontFamily: FONT_OPTIONS[0].value,
      fontSize: 13,
      fontColor: '#374151',
      textAlign: 'left',
    })
    setOpen(false)
  }

  function addWashi(washiId: string) {
    const asset = WASHI_ASSETS.find(w => w.id === washiId)!
    addElement({
      ...makeBaseElement(),
      type: 'washi',
      x: 0,
      y: 8,
      width: 100,
      height: 8,
      rotation: -2,
      assetId: washiId,
      tint: asset.color,
    })
    setOpen(false)
  }

  function addShape(shapeId: string) {
    addElement({
      ...makeBaseElement(),
      type: 'shape',
      width: 20,
      height: 20,
      assetId: shapeId,
      tint: '#f9a8d4',
    })
    setOpen(false)
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingPhoto(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setUploadingPhoto(false); return }

    const ext = file.name.split('.').pop()
    const path = `${user.id}/photos/${entryId}-${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('user-uploads')
      .upload(path, file, { upsert: false })

    if (!uploadError) {
      const { data: { publicUrl } } = supabase.storage
        .from('user-uploads')
        .getPublicUrl(path)

      addElement({
        ...makeBaseElement(),
        type: 'photo',
        x: 5,
        y: 5,
        width: 90,
        height: 60,
        assetUrl: publicUrl,
        objectFit: 'cover',
      })
    }

    setUploadingPhoto(false)
    setOpen(false)
    e.target.value = ''
  }

  async function handleStickerUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingSticker(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setUploadingSticker(false); return }

    const ext = file.name.split('.').pop()
    const path = `${user.id}/stickers/${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('user-uploads')
      .upload(path, file)

    if (!uploadError) {
      const { data: { publicUrl } } = supabase.storage
        .from('user-uploads')
        .getPublicUrl(path)

      const { data: inserted } = await supabase
        .from('user_stickers')
        .insert({ user_id: user.id, name: file.name.replace(/\.[^.]+$/, ''), storage_path: path, url: publicUrl })
        .select('id, name, url')
        .single()

      if (inserted) {
        setUserStickers(prev => [inserted, ...prev])
        addSticker(publicUrl, inserted.id)
      }
    }

    setUploadingSticker(false)
    e.target.value = ''
  }

  const TABS: { id: TrayTab; label: string; icon: string }[] = [
    { id: 'stickers', label: 'Stickers', icon: '⭐' },
    { id: 'photos',   label: 'Photos',   icon: '🖼' },
    { id: 'text',     label: 'Text',     icon: 'Aa' },
    { id: 'washi',    label: 'Washi',    icon: '🎀' },
    { id: 'shapes',   label: 'Shapes',   icon: '◆' },
  ]

  return (
    <>
      {/* Collapsed tray toggle bar */}
      <div className="flex-shrink-0 border-t border-gray-100 bg-white">
        <div className="flex items-center overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                setOpen(true)
              }}
              className={[
                'flex-1 flex flex-col items-center gap-0.5 py-2 px-1 text-center transition-colors min-w-[60px]',
                activeTab === tab.id && open
                  ? 'text-blush-500 border-t-2 border-blush-400'
                  : 'text-gray-400 hover:text-gray-600',
              ].join(' ')}
            >
              <span className="text-lg leading-none">{tab.icon}</span>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Expanded panel */}
        {open && (
          <div className="border-t border-gray-100 animate-slide-up">
            {/* Panel header */}
            <div className="flex items-center justify-between px-4 py-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                {TABS.find(t => t.id === activeTab)?.label}
              </p>
              <button onClick={() => setOpen(false)} className="text-gray-300 hover:text-gray-500 p-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            <div className="px-4 pb-4 max-h-52 overflow-y-auto">

              {/* ── STICKERS ── */}
              {activeTab === 'stickers' && (
                <div className="space-y-3">
                  {/* Upload custom sticker */}
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      onClick={() => stickerInputRef.current?.click()}
                      disabled={uploadingSticker}
                      className="text-xs text-blush-500 hover:text-blush-600 font-medium flex items-center gap-1 disabled:opacity-50"
                    >
                      <span>+</span> Upload sticker
                    </button>
                    <input ref={stickerInputRef} type="file" accept="image/*" className="hidden" onChange={handleStickerUpload} />
                  </div>

                  {/* My uploads */}
                  {userStickers.length > 0 && (
                    <div>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase mb-1.5">My uploads</p>
                      <div className="grid grid-cols-6 gap-1.5">
                        {userStickers.map(s => (
                          <button
                            key={s.id}
                            onClick={() => addSticker(s.url, s.id)}
                            className="aspect-square rounded-lg overflow-hidden bg-gray-50 hover:bg-blush-50 transition-colors flex items-center justify-center"
                            title={s.name}
                          >
                            <Image src={s.url} alt={s.name} width={40} height={40} className="object-contain w-full h-full p-0.5" unoptimized />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Built-in packs */}
                  {packs.map(pack => (
                    <div key={pack.id}>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase mb-1.5">{pack.name}</p>
                      <div className="grid grid-cols-6 gap-1.5">
                        {pack.stickers.map(s => (
                          <button
                            key={s.id}
                            onClick={() => addSticker(s.url, s.id)}
                            className="aspect-square rounded-lg overflow-hidden bg-gray-50 hover:bg-blush-50 transition-colors flex items-center justify-center"
                            title={s.name}
                          >
                            <Image src={s.url} alt={s.name} width={40} height={40} className="object-contain w-full h-full p-0.5" unoptimized />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── PHOTOS ── */}
              {activeTab === 'photos' && (
                <div className="space-y-3">
                  <button
                    onClick={() => photoInputRef.current?.click()}
                    disabled={uploadingPhoto}
                    className="w-full py-8 border-2 border-dashed border-blush-200 hover:border-blush-400 rounded-xl text-center transition-colors disabled:opacity-50"
                  >
                    <div className="text-3xl mb-2">📷</div>
                    <p className="text-sm font-medium text-gray-600">
                      {uploadingPhoto ? 'Uploading…' : 'Tap to choose a photo'}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">From your device</p>
                  </button>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </div>
              )}

              {/* ── TEXT ── */}
              {activeTab === 'text' && (
                <div className="space-y-3">
                  <p className="text-xs text-gray-400">Adds a text box you can move, resize, and edit on the canvas.</p>
                  <div className="grid grid-cols-2 gap-2">
                    {FONT_OPTIONS.map(font => (
                      <button
                        key={font.value}
                        onClick={() => {
                          addElement({
                            ...makeBaseElement(),
                            type: 'text',
                            x: 10, y: 35, width: 80, height: 15,
                            text: 'Write something...',
                            fontFamily: font.value,
                            fontSize: 13,
                            fontColor: '#374151',
                            textAlign: 'left',
                          })
                          setOpen(false)
                        }}
                        className="py-3 rounded-xl border border-gray-100 hover:border-blush-300 hover:bg-blush-50 transition-colors text-sm"
                        style={{ fontFamily: font.value }}
                      >
                        {font.label}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={addText}
                    className="w-full py-2.5 bg-blush-400 hover:bg-blush-500 text-white text-sm font-medium rounded-xl transition-colors"
                  >
                    Add text box
                  </button>
                </div>
              )}

              {/* ── WASHI ── */}
              {activeTab === 'washi' && (
                <div className="grid grid-cols-2 gap-2">
                  {WASHI_ASSETS.map(w => (
                    <button
                      key={w.id}
                      onClick={() => addWashi(w.id)}
                      className="relative h-10 rounded-lg overflow-hidden hover:scale-105 transition-transform"
                      style={{ backgroundColor: w.color }}
                      title={w.label}
                    >
                      {w.pattern === 'dots' && (
                        <div className="absolute inset-0 bg-pattern-dots opacity-40" />
                      )}
                      {w.pattern === 'stripes' && (
                        <div className="absolute inset-0" style={{
                          backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.3) 0px, rgba(255,255,255,0.3) 4px, transparent 4px, transparent 10px)'
                        }} />
                      )}
                      <span className="absolute bottom-0.5 right-1.5 text-[10px] text-white/70 font-medium">{w.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* ── SHAPES ── */}
              {activeTab === 'shapes' && (
                <div className="grid grid-cols-4 gap-2">
                  {SHAPE_ASSETS.map(shape => (
                    <button
                      key={shape.id}
                      onClick={() => addShape(shape.id)}
                      className="aspect-square flex flex-col items-center justify-center gap-1 rounded-xl border border-gray-100 hover:border-blush-300 hover:bg-blush-50 transition-colors"
                      title={shape.label}
                    >
                      <ShapePreview shapeId={shape.id} />
                      <span className="text-[10px] text-gray-400">{shape.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  )
}

function ShapePreview({ shapeId }: { shapeId: string }) {
  if (shapeId === 'shape-circle')  return <div className="w-7 h-7 rounded-full bg-blush-200" />
  if (shapeId === 'shape-diamond') return (
    <div className="w-7 h-7 bg-blush-200" style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }} />
  )
  if (shapeId === 'shape-star')    return (
    <div className="w-7 h-7 bg-blush-200" style={{ clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' }} />
  )
  if (shapeId === 'shape-heart')   return (
    <svg viewBox="0 0 100 90" className="w-7 h-7">
      <path d="M50 85 L10 40 C0 20 15 0 35 0 C43 0 50 5 50 5 C50 5 57 0 65 0 C85 0 100 20 90 40 Z" fill="#f9a8d4" />
    </svg>
  )
  if (shapeId === 'shape-banner')  return (
    <svg viewBox="0 0 200 60" className="w-10 h-4">
      <path d="M0 10 L190 10 L200 30 L190 50 L0 50 L10 30 Z" fill="#f9a8d4" />
    </svg>
  )
  return <div className="w-7 h-7 bg-blush-200 rounded" />
}
