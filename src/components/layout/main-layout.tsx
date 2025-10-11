import { AppHeader } from "./header"

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <div className="fixed inset-0 -z-10 bg-transparent">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
          src="https://videos.pexels.com/video-files/8006132/8006132-hd_1920_1080_25fps.mp4"
        />
        <div className="absolute inset-0 bg-black/50"></div>
      </div>
      <AppHeader />
      <main className="p-4 lg:p-6">
        {children}
      </main>
    </div>
  )
}
