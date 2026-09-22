'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { ALL_RUSSIA_REGIONS, RegionPriceInfo } from '@/data/allRegionsData';
import { AlertCircle, Info, CheckCircle, TrendingUp, ZoomIn } from 'lucide-react';
import styles from './MacroSvgMap.module.css';

interface TooltipState {
  region: RegionPriceInfo;
  x: number;
  y: number;
}

export const MacroSvgMap: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'restrictions' | 'prices'>('restrictions');
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const { setSelectedRegion, setSelectedCity, setViewMode } = useFuelStore();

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

        const paths = svg.querySelectorAll<SVGPathElement>('path');
        paths.forEach((path) => {
          const code = (
            path.getAttribute('data-code') ||
            path.getAttribute('id') ||
            ''
          ).toUpperCase().trim();

          const info = ALL_RUSSIA_REGIONS[code];

          if (info) {
            if (activeTab === 'restrictions') {
              if (info.restriction === 'full') {
                path.setAttribute('fill', '#b91c1c');
              } else if (info.restriction === 'partial') {
                path.setAttribute('fill', '#f87171');
              } else {
                path.setAttribute('fill', '#475569');
              }
            } else {
              const price = info.prices.ai95;
              if (price > 75) path.setAttribute('fill', '#b91c1c');
              else if (price > 69) path.setAttribute('fill', '#ea580c');
              else path.setAttribute('fill', '#10b981');
            }
          } else {
            path.setAttribute('fill', '#27272a');
          }

          path.setAttribute('stroke', '#0a0a0c');
          path.setAttribute('stroke-width', '0.7');

          path.addEventListener('mouseenter', () => {
            path.setAttribute('stroke', '#ffffff');
            path.setAttribute('stroke-width', '1.8');
            path.style.filter = 'brightness(1.25)';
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
            path.setAttribute('stroke', '#0a0a0c');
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
  }, [activeTab, setSelectedRegion, setSelectedCity, setViewMode]);

  return (
    <section className={styles.section}>
      <div className={styles.controlsBar}>
        <div>
          <h2 className={styles.title}>
            Топливный кризис? Цены на бензин и ограничения по регионам РФ
          </h2>
          <p className={styles.subtitle}>
            Интерактивная карта 89 субъектов. Наведите курсор для просмотра цен или нажмите для перехода к АЗС
          </p>
        </div>

        <div className={styles.switchGroup}>
          <button
            type="button"
            onClick={() => setActiveTab('restrictions')}
            className={`${styles.switchBtn} ${
              activeTab === 'restrictions' ? styles.switchBtnActiveRestrictions : ''
            }`}
          >
            Ограничения
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('prices')}
            className={`${styles.switchBtn} ${
              activeTab === 'prices' ? styles.switchBtnActivePrices : ''
            }`}
          >
            Цены
          </button>
        </div>
      </div>

      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={styles.dotRed} />
          36 полные
        </span>
        <span className={styles.legendItem}>
          <span className={styles.dotPeach} />
          40 частичные
        </span>
        <span className={styles.legendItem}>
          <span className={styles.dotGray} />
          без ограничений
        </span>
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

        {tooltip && (
          <div
            className={styles.tooltip}
            style={{
              left: `${Math.min(tooltip.x + 20, 290)}px`,
              top: `${Math.min(tooltip.y + 20, 280)}px`,
            }}
          >
            <div className={styles.tooltipHeader}>
              <span className={styles.regionTitle}>
                {tooltip.region.name}
              </span>
              {tooltip.region.restriction === 'full' && (
                <span className={styles.badgeFull}>
                  <AlertCircle className="w-3 h-3 shrink-0" /> полное
                </span>
              )}
              {tooltip.region.restriction === 'partial' && (
                <span className={styles.badgePartial}>
                  <Info className="w-3 h-3 shrink-0" /> частичное
                </span>
              )}
              {tooltip.region.restriction === 'none' && (
                <span className={styles.badgeNone}>
                  <CheckCircle className="w-3 h-3 shrink-0" /> свободно
                </span>
              )}
            </div>

            <div className={styles.priceList}>
              <div className={styles.priceRow}>
                <span className={styles.priceLabel}>АИ-95</span>
                <span className={styles.priceVal}>
                  {tooltip.region.prices.ai95.toFixed(2)} ₽
                </span>
              </div>
              <div className={styles.priceRow}>
                <span className={styles.priceLabel}>АИ-92</span>
                <span className={styles.priceVal}>
                  {tooltip.region.prices.ai92.toFixed(2)} ₽
                </span>
              </div>
              <div className={styles.priceRow}>
                <span className={styles.priceLabel}>дизель</span>
                <span className={styles.priceVal}>
                  {tooltip.region.prices.dt.toFixed(2)} ₽
                </span>
              </div>

              <div className={styles.trendMeta}>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Индексы ОМТ benzup.ru · 21.09.2026</span>
              </div>
            </div>

            <div className={styles.clickHint}>
              <ZoomIn className="w-3 h-3" />
              <span>Нажмите, чтобы открыть АЗС</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};