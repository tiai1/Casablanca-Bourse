import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://markets.tiaisolutions.pro'

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'TIAI Markets — Stock Portfolio & Analysis',
    template: '%s | TIAI Markets',
  },
  description:
    'Track your portfolio, analyze stocks with real-time data, and stay on top of the markets. TIAI Markets is part of the TIAI Solutions professional suite.',
  keywords: ['stocks', 'portfolio tracker', 'stock screener', 'trading', 'finance', 'TIAI Markets', 'tiaisolutions'],
  authors: [{ name: 'TIAI Solutions', url: 'https://www.tiaisolutions.pro' }],
  creator: 'TIAI Solutions',
  openGraph: {
    title: 'TIAI Markets — Stock Portfolio & Analysis',
    description: 'Professional stock portfolio analysis and management. Part of the TIAI Solutions suite.',
    url: APP_URL,
    siteName: 'TIAI Markets',
    type: 'website',
    locale: 'en_US',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'TIAI Markets',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TIAI Markets',
    description: 'Professional stock portfolio analysis and management.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased" style={{ backgroundColor: '#18181b', color: '#ffffff' }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
