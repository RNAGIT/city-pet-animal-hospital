import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'

export const metadata: Metadata = {
  title: 'City Pet Animal Hospital',
  description: 'Quality veterinary care at City Pet Animal Hospital',
  keywords: ['veterinary care', 'animal hospital', 'pet health', 'City Pet Animal Hospital'],
  authors: [{ name: 'City Pet Animal Hospital Team' }],
  openGraph: {
    title: 'City Pet Animal Hospital',
    description: 'Quality veterinary care at City Pet Animal Hospital',
    siteName: 'City Pet Animal Hospital',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'City Pet Animal Hospital',
    description: 'Quality veterinary care at City Pet Animal Hospital',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  )
}