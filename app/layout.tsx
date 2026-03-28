// Root layout for GitHub Portfolio
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AccessibilityProvider } from '@/components/accessibility-provider'
import './globals.css'

const geistSans = Geist({
  subsets: ["latin"],
  variable: '--font-geist-sans',
})
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: '--font-geist-mono',
})

export const metadata: Metadata = {
  title: 'Lekim Zlavdinov | Software Engineer',
  description: 'Personal portfolio and GitHub analytics dashboard showcasing my side projects, open-source contributions, and development experience.',
  keywords: [
    'Lekim Zlavdinov',
    'Software Engineer',
    'Frontend Developer',
    'Full Stack Developer',
    'Portfolio',
    'React',
    'Next.js',
    'GitHub Analytics'
  ],
  authors: [{ name: 'Lekim Zlavdinov', url: 'https://github.com/qoziwe' }],
  creator: 'Lekim Zlavdinov',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://qoziwe.github.io/',
    title: 'Lekim Zlavdinov | Software Engineer',
    description: 'Personal portfolio and GitHub analytics dashboard showcasing my side projects, open-source contributions, and development experience.',
    siteName: 'Lekim Zlavdinov Portfolio',
    images: [
      {
        url: 'https://qoziwe.github.io/og-image.jpg', // You can replace this later with a real image path if desired
        width: 1200,
        height: 630,
        alt: 'Lekim Zlavdinov | Software Engineer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lekim Zlavdinov | Software Engineer',
    description: 'Personal portfolio and GitHub analytics dashboard showcasing my side projects, open-source contributions, and development experience.',
    creator: '@qoziwe',
    images: ['https://qoziwe.github.io/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased min-h-dvh bg-[#050508] overscroll-none`}>
        <AccessibilityProvider>
          {children}
        </AccessibilityProvider>
        <Analytics />
      </body>
    </html>
  )
}
