// app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Podcast Strategy Generator',
  description: 'Transforme transcrições de podcast em estratégia de conteúdo',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
          <Link href="/" className="font-bold text-violet-700 text-lg">
            🎙️ Podcast Strategy
          </Link>
          <Link href="/settings" className="text-sm text-gray-500 hover:text-violet-600">
            ⚙️ Configurações
          </Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  )
}
