import './globals.css';
import React from 'react';

export const metadata = {
  title: 'FuelRadar — Мониторинг наличия топлива',
  description: 'Фактическое наличие бензина и региональные ограничения',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="bg-[#0a0a0c] text-white antialiased">
        {children}
      </body>
    </html>
  );
}