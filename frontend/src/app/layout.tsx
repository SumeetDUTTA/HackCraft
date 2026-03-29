import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CivicSense AI — Real-Time Public Intelligence',
  description: 'Monitor public grievances, complaints, and sentiment across India in real-time using AI-powered intelligence.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" style={{ position: 'relative' }} suppressHydrationWarning>
        <div className="bg-glow" />
        {children}
      </body>
    </html>
  );
}
