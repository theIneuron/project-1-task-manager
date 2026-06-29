import './globals.css'

export const metadata = {
  title: 'Task Manager',
}

export default function RootLayout({ children }) {
  return (
    <html lang="uz">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  )
}
