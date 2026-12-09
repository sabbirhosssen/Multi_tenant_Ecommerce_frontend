import type { Metadata } from 'next';
import { Poppins, Inter } from 'next/font/google';
import './globals.css';
import AuthHydration from '@/components/AuthHydration';
import SiteChrome from '@/components/SiteChrome';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-poppins',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Shopshoily | Independent store storefronts',
  description: 'Tenant-scoped product storefronts for independent stores.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} ${inter.variable} font-sans bg-white text-gray-900`}>
        <AuthHydration />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
