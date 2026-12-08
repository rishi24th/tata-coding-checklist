import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'

const atkinson = localFont({
  src: [
    { path: './fonts/atkinson-next-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/atkinson-next-400-italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/atkinson-next-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-atkinson',
  display: 'swap',
})

const fredoka = localFont({
  src: [{ path: './fonts/fredoka-var.woff2', weight: '300 700', style: 'normal' }],
  variable: '--font-fredoka',
  display: 'swap',
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://best-friend-health-buddy.vercel.app'

export const metadata: Metadata = {
  title: {
    default: 'Best Friend Health Buddy: a friendly daily health check-in for adults over 50',
    template: '%s | Best Friend Health Buddy',
  },
  description:
    'A friendly animated buddy and seven simple tools that help adults over 50 keep track of blood pressure, medicines, sleep, water and doctor visits, a minute a day. No apps, no accounts.',
  metadataBase: new URL(siteUrl),
  openGraph: {
    title: 'Best Friend Health Buddy',
    description: 'A 60-second daily health check-in with a friendly buddy, plus a blood pressure log, pill chart, health journal and doctor visit sheet.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#faf3e8',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="bestfriendbuddy" className={`${atkinson.variable} ${fredoka.variable}`}>
      <body className="font-sans antialiased">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        {children}
        <div id="print-root" />
      </body>
    </html>
  )
}
