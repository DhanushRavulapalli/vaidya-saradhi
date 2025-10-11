import { AppHeader } from "./header"

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover -z-10"
        src="https://videos.pexels.com/video-files/8006132/8006132-hd_1920_1080_25fps.mp4"
      />
      <div className="fixed inset-0 bg-black/50 -z-10"></div>
      
      <div className="relative z-10 flex flex-col min-h-screen">
        <AppHeader />
        <main className="flex-grow p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
