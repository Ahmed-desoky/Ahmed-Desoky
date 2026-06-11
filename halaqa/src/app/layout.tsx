import type { Metadata } from 'next'
import { Noto_Sans_Arabic, Inter } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import './globals.css'

const notoSansArabic = Noto_Sans_Arabic({
  variable: '--font-noto-arabic',
  subsets: ['arabic'],
  weight: ['400', '500', '600'],
  display: 'swap',
})

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'حلقة - نظام إدارة تحفيظ القرآن الكريم',
  description: 'نظام متكامل لإدارة دور تحفيظ القرآن الكريم',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${notoSansArabic.variable} ${inter.variable} min-h-screen`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
