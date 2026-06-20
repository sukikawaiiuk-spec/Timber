export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blush-100 via-lavender-50 to-sand-100">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Timber</h1>
          <p className="text-sm text-gray-500 mt-1">Your digital scrapbook journal</p>
        </div>
        {children}
      </div>
    </div>
  )
}
