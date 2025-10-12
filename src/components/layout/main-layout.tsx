
export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed top-0 left-0 w-full h-full object-cover -z-10"
        src="https://videos.pexels.com/video-files/5488124/5488124-hd_1920_1080_25fps.mp4"
      />
      <div className="absolute top-0 left-0 w-full h-full bg-background/50 dark:bg-background/80 -z-10" />
      <main className="flex-grow p-4 md:p-6 lg:p-8">
          {children}
      </main>
    </div>
  )
}
