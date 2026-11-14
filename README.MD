# FuelRadar

Веб-сервис мониторинга цен на топливо и доступности АЗС по всей России. Сервис объединяет интерактивную векторную карту регионов РФ, детальную карту станций городов на базе Leaflet и актуальные оптовые/розничные индексы цен ОМТ.

---

## Основные возможности

- **Интерактивная макро-карта РФ (`MacroSvgMap`):** Векторная SVG-карта всех 89 субъектов РФ с разделением по федеральным округам, быстрой навигацией и отображением региональных индексов цен.
- **Городская карта АЗС (`CityStationsMap`):** Картографический движок на Leaflet с кластеризацией (`leaflet.markercluster`), фирменными метками брендов и автопостроением маршрута через Яндекс Карты / Навигатор.
- **Оффлайн-база данных:** 13 000+ верифицированных АЗС в 1 117 городах России (`src/data/stations-database/RU-*.json`) с точными GPS-координатами, брендами и адресами.
- **Фильтрация:** Мгновенный фильтр по сетям АЗС (Газпромнефть, Лукойл, Роснефть, Татнефть, Башнефть, Teboil и др.) и маркам топлива (АИ-92, АИ-95, АИ-98, АИ-100, ДТ, Пропан, Метан).
- **Сводка ОМТ:** Индексация свежих цен моторного топлива по регионам РФ через шлюз ОМТ-Консалт.

---

## Стек

- **Фреймворк:** [Next.js 14](https://nextjs.org/) (App Router, React 18, TypeScript 5)
- **Бэкенд:** Serverless API эндпоинты (`/api/stations`), in-memory кэширование
- **База данных:** Файловая JSON-база (89 файлов `RU-*.json` по регионам РФ)
- **Стилизация:** [Tailwind CSS](https://tailwindcss.com/) + CSS Modules (Dark Theme)
- **Управление состоянием:** [Zustand 5](https://zustand-demo.pmnd.rs/)
- **Карты:** [Leaflet 1.9](https://leafletjs.com/) + [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster), векторная SVG-карта РФ
- **Парсинг:** [Cheerio](https://cheerio.js.org/), [TSX](https://github.com/privatenumber/tsx)

---

## Команды для запуска проекта

### 1. Установка зависимостей
```bash
npm install
```

### 2. Запуск локального сервера разработки
```bash
npm run dev
```
Сервис будет доступен по адресу: http://localhost:3000

### 3. Cборка и запуск
```bash
# Сборка проекта
npm run build

# Запуск продакшен-сервера
npm run start
```

---

## Скрипты синхронизации данных

| Команда | Описание |
| :--- | :--- |
| `npm run sync:omt` | Парсинг и обновление свежих региональных цен на топливо с индекса ОМТ (`src/data/latest-omt.json`). |
| `npm run sync:cities` | Пересчёт количества станций по городам и синхронизация кэша `cityStationCounts.ts`. |

---

## Структура проекта

```text
fuel-radar/
├── public/                 # Статические файлы, векторные карты (russia.svg), иконки и PWA-манифест
├── scripts/                # Скрипты сборки БД, синхронизации цен ОМТ и парсеров
├── src/
│   ├── app/                # Next.js App Router (layout, page, /api/stations)
│   ├── components/
│   │   ├── analytics/      # Шапка, выбор регионов/городов (RegionCityBar, Header)
│   │   ├── cards/          # Карточки заправок, детальный модал (StationCard, StationDetails)
│   │   ├── filters/        # Фильтры брендов и топлива (BrandFilterBar, FuelFilterBar)
│   │   ├── map/            # Интерактивные карты (MacroSvgMap, CityStationsMap)
│   │   └── ui/             # Аватары брендов, скелетоны загрузки
│   ├── data/
│   │   ├── stations-database/ # База 89 регионов РФ (RU-*.json, 13 000+ АЗС)
│   │   ├── citiesData.json    # Реестр городов РФ с координатами
│   │   └── latest-omt.json    # Актуальные региональные цены ОМТ
│   ├── lib/                # Утилиты безопасности, санитизация и rate limiter
│   ├── store/              # Хранилище состояния (useFuelStore)
│   └── types/              # TypeScript-интерфейсы (GasStation, FuelItem, RegionAnalytics)
├── next.config.mjs         # Конфигурация Next.js и CSP/безопасные заголовки
├── tailwind.config.js      # Конфигурация темы и стилей Tailwind
└── tsconfig.json           # Настройки TypeScript
```