'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { ALL_RUSSIA_REGIONS, RegionPriceInfo } from '@/data/allRegionsData';
import { TrendingUp, ZoomIn } from 'lucide-react';
import styles from './MacroSvgMap.module.css';

interface TooltipState {
  region: RegionPriceInfo;
  x: number;
  y: number;
}

export const MacroSvgMap: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const { theme, setSelectedRegion, setSelectedCity, setViewMode } = useFuelStore();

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

        const paths = svg.querySelectorAll<SVGPathElement>('path');
        paths.forEach((path) => {
          const code = (
            path.getAttribute('data-code') ||
            path.getAttribute('id') ||
            ''
          ).toUpperCase().trim();

          const info = ALL_RUSSIA_REGIONS[code];

          if (info) {
            const price = info.prices.ai95;
            // Цветовая шкала цен на бензин (АИ-95)
            if (isLight) {
              // Палитра светлой темы (стиль nofuel.cc)
              if (price > 75) path.setAttribute('fill', '#e11d48'); // высокая цена (красный)
              else if (price > 69) path.setAttribute('fill', '#f97316'); // средняя (оранжевый)
              else path.setAttribute('fill', '#10b981'); // нормальная (зеленый)
            } else {
              // Палитра темной темы
              if (price > 75) path.setAttribute('fill', '#dc2626');
              else if (price > 69) path.setAttribute('fill', '#ea580c');
              else path.setAttribute('fill', '#059669');
            }
          } else {
            path.setAttribute('fill', isLight ? '#e2e8f0' : '#27272a');
          }

          path.setAttribute('stroke', defaultStroke);
          path.setAttribute('stroke-width', '0.7');

          path.addEventListener('mouseenter', () => {
            path.setAttribute('stroke', hoverStroke);
            path.setAttribute('stroke-width', '2');
            path.style.filter = 'brightness(1.15)';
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
            path.setAttribute('stroke', defaultStroke);
            path.setAttribute('stroke-width', '0.7');
            path.style.filter = 'none';
            setTooltip(null);
          });

          path.addEventListener('click', () => {
            if (info) {
              setSelectedRegion(info.id);
              setSelectedCity(info.city);
              setViewMode('micro');
            }
          });
        });

        setIsLoading(false);
      })
      .catch((err: Error) => {
        console.error('Ошибка рендеринга карты РФ:', err);
        setLoadError(err.message);
        setIsLoading(false);
      });
  }, [theme, setSelectedRegion, setSelectedCity, setViewMode]);

  // Расчет плавающей позиции тултипа возле курсора мыши
  const getTooltipStyle = () => {
    if (!tooltip || !containerRef.current) return {};
    const containerWidth = containerRef.current.clientWidth;

    // Если курсор ближе к правому краю, разворачиваем окно влево от мыши
    const isRightEdge = tooltip.x > containerWidth - 270;
    const posX = isRightEdge ? tooltip.x - 265 : tooltip.x + 18;
    const posY = tooltip.y + 12;

    return {
      left: `${posX}px`,
      top: `${posY}px`,
    };
  };

  return (
    <section className={styles.section}>
      <div className={styles.controlsBar}>
        <div>
          <h2 className={styles.title}>
            Розничные цены на бензин (АИ-95) по регионам РФ
          </h2>
          <p className={styles.subtitle}>
            Интерактивная карта 89 субъектов. Наведите курсор на регион для просмотра цен
          </p>
        </div>

        {/* Шкала градации стоимости */}
        <div className={styles.priceLegend}>
          <span className={styles.legendItem}>
            <span className={styles.dotRed} />
            Выше 75 ₽
          </span>
          <span className={styles.legendItem}>
            <span className={styles.dotOrange} />
            69 – 75 ₽
          </span>
          <span className={styles.legendItem}>
            <span className={styles.dotGreen} />
            До 69 ₽
          </span>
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

        {/* Всплывающее окно строго рядом с курсором */}
        {tooltip && (
          <div className={styles.tooltip} style={getTooltipStyle()}>
            <div className={styles.tooltipHeader}>
              <span className={styles.regionTitle}>{tooltip.region.name}</span>
              <span className={styles.badgePrice}>АИ-95: {tooltip.region.prices.ai95.toFixed(2)} ₽</span>
            </div>

            <div className={styles.priceList}>
              <div className={styles.priceRow}>
                <span className={styles.priceLabel}>АИ-95</span>
                <span className={styles.priceVal}>{tooltip.region.prices.ai95.toFixed(2)} ₽</span>
              </div>
              <div className={styles.priceRow}>
                <span className={styles.priceLabel}>АИ-92</span>
                <span className={styles.priceVal}>{tooltip.region.prices.ai92.toFixed(2)} ₽</span>
              </div>
              <div className={styles.priceRow}>
                <span className={styles.priceLabel}>Дизель</span>
                <span className={styles.priceVal}>{tooltip.region.prices.dt.toFixed(2)} ₽</span>
              </div>

              <div className={styles.trendMeta}>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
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