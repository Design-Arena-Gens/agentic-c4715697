import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Nifty 50 AI Trading Agent',
  description: 'Advanced AI trading agent with real-time market data, dynamic support/resistance levels, and RSI analysis',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
