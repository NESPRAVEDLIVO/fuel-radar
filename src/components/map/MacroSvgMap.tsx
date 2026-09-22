// src/components/map/MacroSvgMap.tsx
'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { ALL_RUSSIA_REGIONS, RegionPriceInfo } from '@/data/allRegionsData';
import { TrendingUp, ZoomIn } from 'lucide-react';
import styles from './MacroSvgMap.module.css';

type MapFuelMode = 'avg' | 'ai92' | 'ai95' | 'ai100' | 'dt';

interface TooltipState {
  region: RegionPriceInfo;
  x: number;
  y: number;
}

function interpolateColor(color1: number[], color2: number[], factor: number): string {
  const r = Math.round(color1[0] + factor * (color2[0] - color1[0]));
  const g = Math.round(color1[1] + factor * (color2[1] - color1[1]));
  const b = Math.round(color1[2] + factor * (color2[2] - color1[2]));
  return `rgb(${r}, ${g}, ${b})`;
}

// Расчет цвета: низкая цена -> светлый коралл/персик, дорогая -> глубокий бордовый
function getRegionColor(val: number, min: number, max: number, isLight: boolean): string {
  if (min === max || isNaN(val)) {
    return isLight ? '#f97316' : '#be123c';
  }

  const t = Math.max(0, Math.min(1, (val - min) / (max - min)));

  if (isLight) {
    const cLow = [254, 215, 170];
    const cMid = [234, 88, 12];
    const cHigh = [112, 26, 117];

    if (t < 0.5) {
      return interpolateColor(cLow, cMid, t * 2);
    } else {
      return interpolateColor(cMid, cHigh, (t - 0.5) * 2);
    }
  } else {
    const cLow = [251, 146, 60];
    const cMid = [190, 18, 60];
    const cHigh = [76, 5, 25];

    if (t < 0.5) {
      return interpolateColor(cLow, cMid, t * 2);
    } else {
      return interpolateColor(cMid, cHigh, (t - 0.5) * 2);
    }
  }
}

export const MacroSvgMap: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapFuel, setMapFuel] = useState<MapFuelMode>('ai95');
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const { theme, setSelectedRegion, setSelectedCity, setViewMode } = useFuelStore();

  const getPriceForRegion = (info: RegionPriceInfo, mode: MapFuelMode): number => {
    if (mode === 'ai92') return info.prices.ai92;
    if (mode === 'ai95') return info.prices.ai95;
    if (mode === 'ai100') return info.prices.ai100 || Number((info.prices.ai95 * 1.18).toFixed(2));
    if (mode === 'dt') return info.prices.dt;
    return (info.prices.ai92 + info.prices.ai95 + (info.prices.ai100 || info.prices.ai95 * 1.18) + info.prices.dt) / 4;
  };

  const { minPrice, maxPrice } = useMemo(() => {
    const values: number[] = [];
    Object.values(ALL_RUSSIA_REGIONS).forEach((item) => {
      const p = getPriceForRegion(item, mapFuel);
      if (p > 0) values.push(p);
    });

    if (values.length === 0) return { minPrice: 52, maxPrice: 85 };
    return {
      minPrice: Math.min(...values),
      maxPrice: Math.max(...values),
    };
  }, [mapFuel]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setIsLoading(true);
    setLoadError(null);

    fetch('/maps/russia.svg')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Файл russia.svg не найден в /public/maps/ (HTTP ${res.status})`);
        }
        return res.text();
      })
      .then((svgText) => {
        container.innerHTML = svgText;
        const svg = container.querySelector('svg');
        if (!svg) {
          throw new Error('Файл не содержит валидного тега <svg>');
        }

        svg.setAttribute('class', 'w-full h-full object-contain cursor-pointer select-none');
        svg.setAttribute('viewBox', '0 0 1000 600');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

        const isLight = theme === 'light';
        const defaultStroke = isLight ? '#ffffff' : '#0a0a0c';
        const hoverStroke = isLight ? '#0f172a' : '#ffffff';

        // Создаем независимый оверлей на самом верхнем слое SVG для идеально ровной обводки
        let hoverOverlay = svg.querySelector<SVGPathElement>('#map-hover-overlay');
        if (!hoverOverlay) {
          hoverOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          hoverOverlay.setAttribute('id', 'map-hover-overlay');
          hoverOverlay.setAttribute('fill', 'none');
          hoverOverlay.setAttribute('pointer-events', 'none');
          hoverOverlay.setAttribute('stroke-linejoin', 'round');
          hoverOverlay.setAttribute('stroke-linecap', 'round');
          hoverOverlay.style.display = 'none';
          svg.appendChild(hoverOverlay);
        }

        let currentActivePath: SVGPathElement | null = null;

        const paths = svg.querySelectorAll<SVGPathElement>('path');
        paths.forEach((path) => {
          if (path.id === 'map-hover-overlay') return;

          const code = (
            path.getAttribute('data-code') ||
            path.getAttribute('id') ||
            ''
          ).toUpperCase().trim();

          const info = ALL_RUSSIA_REGIONS[code];

          if (info) {
            const price = getPriceForRegion(info, mapFuel);
            const fillColor = getRegionColor(price, minPrice, maxPrice, isLight);
            path.setAttribute('fill', fillColor);
          } else {
            path.setAttribute('fill', isLight ? '#fde68a' : '#3f3f46');
          }

          path.setAttribute('stroke', defaultStroke);
          path.setAttribute('stroke-width', '0.75');
          path.style.filter = 'none';

          path.addEventListener('mouseenter', () => {
            if (currentActivePath && currentActivePath !== path) {
              currentActivePath.style.filter = 'none';
            }
            currentActivePath = path;

            path.style.filter = 'brightness(1.18)';

            // Отрисовываем поверх всех полигонов единый четкий контур равной толщины
            const d = path.getAttribute('d');
            if (d && hoverOverlay) {
              hoverOverlay.setAttribute('d', d);
              hoverOverlay.setAttribute('stroke', hoverStroke);
              hoverOverlay.setAttribute('stroke-width', '1.8');
              hoverOverlay.style.display = 'block';
            }

            if (info) {
              const bounds = container.getBoundingClientRect();
              setTooltip({
                region: info,
                x: bounds.left + 50,
                y: bounds.top + 50,
              });
            }
          });

          path.addEventListener('mousemove', (e: MouseEvent) => {
            if (!info) return;
            const bounds = container.getBoundingClientRect();
            setTooltip({
              region: info,
              x: e.clientX - bounds.left,
              y: e.clientY - bounds.top,
            });
          });

          path.addEventListener('mouseleave', () => {
            path.style.filter = 'none';
            if (currentActivePath === path) {
              currentActivePath = null;
              if (hoverOverlay) {
                hoverOverlay.style.display = 'none';
              }
              setTooltip(null);
            }
          });

          path.addEventListener('click', () => {
            if (info) {
              setSelectedRegion(info.id);
              setSelectedCity(info.city);
              setViewMode('micro');
            }
          });
        });

        // Защитный сброс при уходе курсора с карты
        svg.addEventListener('mouseleave', () => {
          if (currentActivePath) {
            currentActivePath.style.filter = 'none';
            currentActivePath = null;
          }
          if (hoverOverlay) {
            hoverOverlay.style.display = 'none';
          }
          setTooltip(null);
        });

        setIsLoading(false);
      })
      .catch((err: Error) => {
        console.error('Ошибка рендеринга карты РФ:', err);
        setLoadError(err.message);
        setIsLoading(false);
      });
  }, [theme, mapFuel, minPrice, maxPrice, setSelectedRegion, setSelectedCity, setViewMode]);

  const getTooltipStyle = () => {
    if (!tooltip || !containerRef.current) return {};
    const containerWidth = containerRef.current.clientWidth;

    const isRightEdge = tooltip.x > containerWidth - 290;
    const posX = isRightEdge ? tooltip.x - 285 : tooltip.x + 16;
    const posY = tooltip.y + 12;

    return {
      left: `${posX}px`,
      top: `${posY}px`,
    };
  };

  const fuelLabels: Record<MapFuelMode, string> = {
    avg: 'Средняя цена',
    ai92: 'АИ-92',
    ai95: 'АИ-95',
    ai100: 'АИ-100',
    dt: 'Дизель (ДТ)',
  };

  const isLight = theme === 'light';
  const legendGradient = isLight
    ? 'linear-gradient(to right, #fed7aa, #ea580c, #701a75)'
    : 'linear-gradient(to right, #fb923c, #be123c, #4c0519)';

  return (
    <section className={styles.section}>
      <div className={styles.controlsBar}>
        <div>
          <h2 className={styles.title}>
            Цены на топливо по субъектам РФ ({fuelLabels[mapFuel]})
          </h2>
          <p className={styles.subtitle}>
            Интерактивная карта 89 регионов. Нажмите на субъект для перехода к проверенным АЗС
          </p>
        </div>

        {/* Панель выбора марки топлива */}
        <div className={styles.fuelChipsGroup}>
          {(['avg', 'ai92', 'ai95', 'ai100', 'dt'] as MapFuelMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setMapFuel(mode)}
              className={`${styles.fuelChip} ${mapFuel === mode ? styles.fuelChipActive : ''}`}
            >
              {fuelLabels[mode]}
            </button>
          ))}
        </div>
      </div>

      <div className={`rf-map ${styles.canvas}`}>
        {isLoading && (
          <div className={styles.loader}>
            <span className={styles.spinner} />
            Загрузка карты России...
          </div>
        )}

        {loadError && (
          <div className={styles.error}>
            Ошибка загрузки: {loadError}
          </div>
        )}

        <div ref={containerRef} className="w-full h-full flex items-center justify-center" />

        {/* Градиентная шкала: Дешево -> Дорого */}
        <div className={styles.gradientLegend}>
          <span className={styles.legendFuelLabel}>{fuelLabels[mapFuel]}:</span>
          <div className={styles.legendBarWrapper}>
            <span className={styles.legendPriceVal}>{minPrice.toFixed(2)} ₽</span>
            <div className={styles.legendBar} style={{ background: legendGradient }} />
            <span className={styles.legendPriceVal}>{maxPrice.toFixed(2)} ₽</span>
          </div>
        </div>

        {/* Плавающий тултип */}
        {tooltip && (
          <div className={styles.tooltip} style={getTooltipStyle()}>
            <div className={styles.tooltipHeader}>
              <h4 className={styles.regionTitle}>{tooltip.region.name}</h4>
            </div>

            <div className={styles.priceList}>
              <div className={`${styles.priceRow} ${mapFuel === 'ai92' ? styles.priceRowActive : ''}`}>
                <span className={styles.priceLabel}>АИ-92</span>
                <span className={styles.priceVal}>{tooltip.region.prices.ai92.toFixed(2)} ₽</span>
              </div>
              <div className={`${styles.priceRow} ${mapFuel === 'ai95' ? styles.priceRowActive : ''}`}>
                <span className={styles.priceLabel}>АИ-95</span>
                <span className={styles.priceVal}>{tooltip.region.prices.ai95.toFixed(2)} ₽</span>
              </div>
              <div className={`${styles.priceRow} ${mapFuel === 'ai100' ? styles.priceRowActive : ''}`}>
                <span className={styles.priceLabel}>АИ-100</span>
                <span className={styles.priceVal}>
                  {(tooltip.region.prices.ai100 || tooltip.region.prices.ai95 * 1.18).toFixed(2)} ₽
                </span>
              </div>
              <div className={`${styles.priceRow} ${mapFuel === 'dt' ? styles.priceRowActive : ''}`}>
                <span className={styles.priceLabel}>Дизель</span>
                <span className={styles.priceVal}>{tooltip.region.prices.dt.toFixed(2)} ₽</span>
              </div>

              <div className={styles.trendMeta}>
                <TrendingUp className="w-3.5 h-3.5 text-rose-500" />
                <span>Индексы ОМТ benzup.ru · 21.09.2026</span>
              </div>
            </div>

            <div className={styles.clickHint}>
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Нажмите, чтобы открыть АЗС</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};