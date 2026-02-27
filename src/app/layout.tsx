import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/Header';
import { Toaster } from '@/components/ui/toaster';
import { Alegreya, Belleza } from 'next/font/google';

const alegreya = Alegreya({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-alegreya',
});

const belleza = Belleza({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-belleza',
});

export const metadata: Metadata = {
  title: 'PastryLog',
  description: 'Log your pastry creations, calculate costs, and save templates for next time.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <body className={`${alegreya.variable} ${belleza.variable} font-body antialiased bg-background`}>
        <Header />
        <main>{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
