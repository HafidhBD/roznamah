import type { Metadata } from 'next';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/readex-pro/600.css';
import '@fontsource/readex-pro/700.css';
import '../globals.css';
import { t } from '@/i18n/core';

export const metadata: Metadata = { title: t('ar', 'admin.brand'), robots: { index: false, follow: false } };

// Admin owns its own root layout: Arabic, RTL, same design tokens and faces as the public site.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-bg">{children}</body>
    </html>
  );
}
