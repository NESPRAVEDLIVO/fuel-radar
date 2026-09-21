export default function HomePage() {
  return (
    <div style={{ backgroundColor: '#0a0a0c', color: '#fff', minHeight: '100vh', padding: '24px', fontFamily: 'sans-serif' }}>
      <header style={{ borderBottom: '1px solid #27272a', paddingBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>FuelRadar</h1>
          <p style={{ fontSize: '13px', color: '#a1a1aa', margin: '4px 0 0 0' }}>
            Мониторинг фактического наличия бензина и ограничений на АЗС
          </p>
        </div>
        <div style={{ background: '#27272a', padding: '6px 12px', borderRadius: '8px', fontSize: '12px' }}>
          Макро-индексы: 21.09.2026
        </div>
      </header>

      <main style={{ marginTop: '32px', textAlign: 'center' }}>
        <div style={{ background: '#18181b', border: '1px solid #27272a', borderRadius: '12px', padding: '48px 24px', maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '18px', marginBottom: '8px' }}>Карта подготавливается к запуску</h2>
          <p style={{ fontSize: '14px', color: '#a1a1aa', lineHeight: '1.5' }}>
            Каркас приложения успешно развернут. Следующим шагом подключим слой Яндекс Карт и моковые данные станций.
          </p>
        </div>
      </main>
    </div>
  );
}