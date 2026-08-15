import './globals.css'
import { Archivo, JetBrains_Mono, Poppins } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { PasswordProtection } from '@/components/password-protection'
import { ScrollProvider } from '@/components/motion/scroll-provider'
import { Metadata, Viewport } from 'next'

// One neo-grotesque for everything. Helvetica Neue leads the stack: it is on
// every Mac, it is the family Neue Haas Grotesk belongs to (the most-used
// typeface on Typewolf), and it costs zero bytes. Archivo is the webfont
// fallback so Windows gets a real grotesque instead of Arial.
//
// No serif, and no warm canvas. A serif display face over a cream background
// is Claude's exact signature (Copernicus over #faf9f5), which is precisely
// what this site must not look like.
const archivo = Archivo({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-grotesque',
  display: 'swap',
})

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

// Used by interactive product demos (Apply, etc.), matches the actual product UI.
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-demo-poppins',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Tayler.id - Senior Full-Stack UX Engineer',
  description: 'With 20+ years bridging design and development. Building production systems for a $16B+ FinTech platform. Expertise in React, Kotlin/Spring, AI/ML integration.',
  keywords: ['Full-Stack Engineer', 'UX Engineer', 'React', 'Kotlin', 'TypeScript', 'AI/ML', 'LangGraph', 'Design Systems'],
  authors: [{ name: 'Tayler Ramsay' }],
  creator: 'Tayler Ramsay',
  openGraph: {
    title: 'Tayler.id - Senior Full-Stack UX Engineer',
    description: '20+ years bridging design and development. Building $16B+ FinTech systems with React, Kotlin, and AI/ML.',
    url: 'https://tayler.id',
    siteName: 'Tayler.id',
    locale: 'en_US',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${archivo.variable} ${jetBrainsMono.variable} ${poppins.variable}`} suppressHydrationWarning>
      <body className="font-body antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
          enableSystem={false}
          storageKey="tayler-id-theme-v3"
          disableTransitionOnChange
        >
          <ScrollProvider>
            {process.env.NEXT_PUBLIC_PASSWORD_PROTECT === 'true' ? (
              <PasswordProtection>
                {children}
              </PasswordProtection>
            ) : (
              children
            )}
          </ScrollProvider>
        </ThemeProvider>
        
        <script dangerouslySetInnerHTML={{
          __html: `
            function launchOnboardIQDemo() {
              // Check if demo server is running
              fetch('http://localhost:3000/api/health')
                .then(() => {
                  // Server is running, open demo
                  window.open('/src/work/onboard-iq.html', '_blank')
                })
                .catch(() => {
                  // Server not running, show instructions
                  alert('Please start the demo server: node backend/server.js')
                })
            }
            
            // Make it globally available
            if (typeof window !== 'undefined') {
              window.launchOnboardIQDemo = launchOnboardIQDemo
            }
          `
        }} />
      </body>
    </html>
  )
}