import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers'

export const metadata: Metadata = {
  title: 'TIAI Markets — Stock Portfolio & Analysis',
  description:
    'Track your portfolio, analyze stocks, and stay on top of the markets with TIAI Markets — part of the TIAI Solutions suite.',
  keywords: ['stocks', 'portfolio', 'trading', 'finance', 'TIAI Markets'],
  openGraph: {
    title: 'TIAI Markets',
    description: 'Professional stock portfolio analysis and management.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased" style={{ backgroundColor: '#18181b', color: '#ffffff' }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
