import ColorDetector from './components/ColorDetector'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-b from-background to-muted">
      <ColorDetector />
    </main>
  )
}