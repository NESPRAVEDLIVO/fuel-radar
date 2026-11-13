import './globals.css';
import React from 'react';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'FuelRadar — Мониторинг наличия топлива',
  description: 'Фактическое наличие бензина на АЗС и статус топливного кризиса по регионам РФ',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'FuelRadar',
  },
};

export const viewport: Viewport = {
  themeColor: '#121316',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" data-theme="dark" className="dark">
      <head>
        <link rel="apple-touch-icon" href="/favicon.ico" />
      </head>
      <body className="bg-[#0a0a0c] text-white antialiased selection:bg-emerald-500/30 selection:text-emerald-300">
        {children}

        {/* Фоновая регистрация Service Worker для PWA */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function(err) {
                    console.log('SW registration skipped:', err);
                  });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}