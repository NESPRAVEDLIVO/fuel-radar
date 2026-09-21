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
      <body style={{ margin: 0, padding: 0, backgroundColor: '#0a0a0c' }}>
        {children}
      </body>
    </html>
  );
}