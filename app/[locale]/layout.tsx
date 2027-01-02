import type { Metadata, Viewport } from 'next'
import { Noto_Sans_KR, Public_Sans } from 'next/font/google'
import { notFound } from 'next/navigation'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import { VisitStatistics } from '@/components/visit-statistics'
import '../globals.css'
import { Footer } from '@/components/footer'
import { PrivacyBanner } from '@/components/privacy-banner'
import { Toaster } from '@/components/ui/sonner'
import { routing } from '@/i18n/routing'

const publicSans = Public_Sans({
  subsets: ['latin'],
  variable: '--font-public-sans',
})

// Korean is split into many small files that load only when a page needs them.
const notoSansKr = Noto_Sans_KR({
  preload: false,
  variable: '--font-noto-sans-kr',
})

type Props = Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: 'site' })
  return {
    title: { default: t('name'), template: `%s - ${t('name')}` },
    description: t('description'),
    icons: { icon: '/crest.png', apple: '/crest.png' },
  }
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
}

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params
  // Paths the proxy skips (e.g. /robots.txt) land here as a "locale".
  if (!hasLocale(routing.locales, locale)) notFound()
  return (
    <html lang={locale} className={`${publicSans.variable} ${notoSansKr.variable}`}>
      <body className="font-sans antialiased">
        <NextIntlClientProvider>
          {/* First in reading order: it floats at the bottom of the screen */}
          <PrivacyBanner />
          <div className="flex min-h-dvh flex-col">
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
          <Toaster theme="light" />
        </NextIntlClientProvider>
        <VisitStatistics />
      </body>
    </html>
  )
}
