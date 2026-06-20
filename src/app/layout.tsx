import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Timber — Digital Scrapbook Journal',
  description: 'Create beautiful digital scrapbook journal entries with stickers, photos, and more.',
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#f9a8d4',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-blush-50 text-gray-900 min-h-screen">
        {children}
      </body>
    </html>
  )
}
