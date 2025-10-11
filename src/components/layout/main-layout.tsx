
export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-white to-yellow-100 dark:from-background dark:to-yellow-900/50">
      <main className="flex-grow p-4 lg:p-6">
          {children}
      </main>
    </div>
  )
}
