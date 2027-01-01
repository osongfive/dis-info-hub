import type { Metadata } from 'next'
import { Geist, Geist_Mono, Caveat } from 'next/font/google'
import { notFound } from 'next/navigation'
import { Analytics } from '@vercel/analytics/next'
import '../globals.css'
import { Footer } from '@/components/footer'
import { PrivacyBanner } from '@/components/privacy-banner'
import { Toaster } from '@/components/ui/sonner'

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
})

const _caveat = Caveat({ subsets: ['latin'], variable: '--font-accent' })

export const metadata: Metadata = {
  title: 'DIS Information Hub',
  description: 'Search through school documents with AI',
  icons: {
    icon: [
      {
        url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-TOKsutbVosrZUWb3zKaGAcLVX6jufQ.png',
        href: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-TOKsutbVosrZUWb3zKaGAcLVX6jufQ.png',
      },
    ],
    apple: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-TOKsutbVosrZUWb3zKaGAcLVX6jufQ.png',
  },
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<any>;
}>) {
  const resolvedParams = await params;
  const locale = resolvedParams?.locale || "en";
  // Paths the proxy skips (e.g. /robots.txt) land here as a "locale".
  if (locale !== "en" && locale !== "ko") notFound();
  return (
    <html lang={locale}>
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased ${_caveat.variable}`}>
        <div className="flex min-h-screen flex-col">
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
        <PrivacyBanner />
        <Toaster theme="light" />
        <Analytics />
      </body>
    </html>
  )
}
