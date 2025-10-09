import { AppHeader } from "./header"

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background min-h-screen">
      <AppHeader />
      <main className="p-4 lg:p-6">
        {children}
      </main>
    </div>
  )
}
