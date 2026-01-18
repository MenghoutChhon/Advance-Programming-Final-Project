import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Khmer AI Writer',
  description: 'AI-powered writing assistant for Khmer language with auto-suggestions and named entity recognition',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="km">
      <body>{children}</body>
    </html>
  )
}
