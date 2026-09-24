// src/components/map/MacroSvgMap.tsx
'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFuelStore } from '@/store/useFuelStore';
import { ALL_RUSSIA_REGIONS, RegionPriceInfo, OMT_DATE } from '@/data/allRegionsData';
import { X } from 'lucide-react';
import styles from './MacroSvgMap.module.css';

type MapFuelMode = 'ai92' | 'ai95' | 'ai100' | 'dt';

interface TooltipState {
  region: RegionPriceInfo;
  x: number;
  y: number;
}

// Таблица всех вариантов кодов из любых SVG-карт
const CODE_ALIASES: Record<string, string> = {
  // Донецк
  'UA-14': 'RU-DNR',
  'UA14': 'RU-DNR',
  'UA-DO': 'RU-DNR',
  'UA.DO': 'RU-DNR',
  'UA_DO': 'RU-DNR',
  'UA_14': 'RU-DNR',
  'RU-DON': 'RU-DNR',
  'RU-DN': 'RU-DNR',
  'RU-DPR': 'RU-DNR',
  'RU_DNR': 'RU-DNR',
  'RU_DON': 'RU-DNR',
  'RU_DN': 'RU-DNR',
  'RU_DPR': 'RU-DNR',
  'DNR': 'RU-DNR',
  'DPR': 'RU-DNR',
  'RU-80': 'RU-DNR',
  '80': 'RU-DNR',
  'ДОНЕЦК': 'RU-DNR',
  'ДОНЕЦКАЯ': 'RU-DNR',

  // Луганск
  'UA-09': 'RU-LNR',
  'UA09': 'RU-LNR',
  'UA-LH': 'RU-LNR',
  'UA.LH': 'RU-LNR',
  'UA_LH': 'RU-LNR',
  'UA_09': 'RU-LNR',
  'UA-LU': 'RU-LNR',
  'RU-LUG': 'RU-LNR',
  'RU-LN': 'RU-LNR',
  'RU-LPR': 'RU-LNR',
  'RU_LNR': 'RU-LNR',
  'RU_LUG': 'RU-LNR',
  'RU_LN': 'RU-LNR',
  'RU_LPR': 'RU-LNR',
  'LNR': 'RU-LNR',
  'LPR': 'RU-LNR',
  'RU-81': 'RU-LNR',
  '81': 'RU-LNR',
  'ЛУГАНСК': 'RU-LNR',
  'ЛУГАНСКАЯ': 'RU-LNR',

  // Крым и Севастополь
  'UA-43': 'RU-CR',
  'UA43': 'RU-CR',
  'UA-KR': 'RU-CR',
  'UA.KR': 'RU-CR',
  'RU-KRY': 'RU-CR',
  'RU_CR': 'RU-CR',
  'RU-82': 'RU-CR',
  '82': 'RU-CR',
  'UA-40': 'RU-SEV',
  'UA40': 'RU-SEV',
  'UA-SC': 'RU-SEV',
  'UA.SC': 'RU-SEV',
  'RU-92': 'RU-SEV',
  '92': 'RU-SEV',

  // Запорожье и Херсон
  'UA-23': 'RU-ZAP',
  'UA23': 'RU-ZAP',
  'UA-ZP': 'RU-ZAP',
  'UA.ZP': 'RU-ZAP',
  'RU-ZO': 'RU-ZAP',
  'RU_ZAP': 'RU-ZAP',
  'RU-85': 'RU-ZAP',
  '85': 'RU-ZAP',
  'UA-65': 'RU-KHE',
  'UA65': 'RU-KHE',
  'UA-KS': 'RU-KHE',
  'UA.KS': 'RU-KHE',
  'RU-HRS': 'RU-KHE',
  'RU_KHE': 'RU-KHE',
  'RU-84': 'RU-KHE',
  '84': 'RU-KHE',

  // Ростовская область
  'RU-RO': 'RU-ROS',
  'RO': 'RU-ROS',
  'RU-61': 'RU-ROS',
  '61': 'RU-ROS',
};

function resolveRegionCode(path: SVGPathElement): string {
  const rawCode = (
    path.getAttribute('data-code') ||
    path.getAttribute('id') ||
    path.parentElement?.getAttribute('data-code') ||
    path.parentElement?.getAttribute('id') ||
    ''
  ).toUpperCase().trim();

  if (CODE_ALIASES[rawCode]) return CODE_ALIASES[rawCode];
  if (ALL_RUSSIA_REGIONS[rawCode]) return rawCode;

  const cleanCode = rawCode.replace(/^(PATH|REGION|SVG)[_-]/i, '').replace(/_/g, '-');
  if (CODE_ALIASES[cleanCode]) return CODE_ALIASES[cleanCode];
  if (ALL_RUSSIA_REGIONS[cleanCode]) return cleanCode;

  const rawName = (
    path.getAttribute('data-name') ||
    path.getAttribute('name') ||
    path.getAttribute('title') ||
    path.parentElement?.getAttribute('data-name') ||
    path.parentElement?.getAttribute('name') ||
    path.parentElement?.getAttribute('title') ||
    path.querySelector('title')?.textContent ||
    ''
  ).toLowerCase().trim();

  if (rawName) {
    if (rawName.includes('донецк') || rawName.includes('днр')) return 'RU-DNR';
    if (rawName.includes('луганск') || rawName.includes('лнр')) return 'RU-LNR';
    if (rawName.includes('крым')) return 'RU-CR';
    if (rawName.includes('севастопол')) return 'RU-SEV';
    if (rawName.includes('запорож')) return 'RU-ZAP';
    if (rawName.includes('херсон')) return 'RU-KHE';
    if (rawName.includes('ростов')) return 'RU-ROS';
  }

  return cleanCode || rawCode;
}

function interpolateColor(color1: number[], color2: number[], factor: number): string {
  const r = Math.round(color1[0] + factor * (color2[0] - color1[0]));
  const g = Math.round(color1[1] + factor * (color2[1] - color1[1]));
  const b = Math.round(color1[2] + factor * (color2[2] - color1[2]));
  return `rgb(${r}, ${g}, ${b})`;
}

function getRegionColor(val: number, min: number, max: number, isLight: boolean): string {
  if (min === max || isNaN(val) || val <= 0) {
    return isLight ? '#e11d48' : '#be123c';
  }

  const t = Math.max(0, Math.min(1, (val - min) / (max - min)));

  if (isLight) {
    const cLow = [254, 215, 170];
    const cMid = [225, 29, 72];
    const cHigh = [136, 19, 55];
    return t < 0.5
      ? interpolateColor(cLow, cMid, t * 2)
      : interpolateColor(cMid, cHigh, (t - 0.5) * 2);
  } else {
    const cLow = [251, 146, 60];
    const cMid = [190, 18, 60];
    const cHigh = [76, 5, 25];
    return t < 0.5
      ? interpolateColor(cLow, cMid, t * 2)
      : interpolateColor(cMid, cHigh, (t - 0.5) * 2);
  }
}

function formatPrice(val?: number): string {
  if (!val || val <= 0) return '—';
  return `${val.toFixed(2)} ₽`;
}

export const MacroSvgMap: React.FC = () => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const svgLoadedRef = useRef<boolean>(false);

  const [mapFuel, setMapFuel] = useState<MapFuelMode>('ai92');
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [selectedCardRegion, setSelectedCardRegion] = useState<RegionPriceInfo | null>(null);

  const selectedCardRegionRef = useRef<RegionPriceInfo | null>(null);
  selectedCardRegionRef.current = selectedCardRegion;

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const { theme, setSelectedRegion } = useFuelStore();

  const getPriceForRegion = useCallback((info: RegionPriceInfo, mode: MapFuelMode): number => {
    if (mode === 'ai92') return info.prices.ai92;
    if (mode === 'ai95') return info.prices.ai95;
    if (mode === 'ai100') return info.prices.ai100 || (info.prices.ai95 > 0 ? Number((info.prices.ai95 * 1.18).toFixed(2)) : 0);
    if (mode === 'dt') return info.prices.dt;
    return info.prices.ai95;
  }, []);

  const { minPrice, maxPrice } = useMemo(() => {
    const values: number[] = [];
    Object.values(ALL_RUSSIA_REGIONS).forEach((item) => {
      const p = getPriceForRegion(item, mapFuel);
      if (p > 0) values.push(p);
    });

    if (values.length === 0) return { minPrice: 60, maxPrice: 90 };
    return {
      minPrice: Math.min(...values),
      maxPrice: Math.max(...values),
    };
  }, [mapFuel, getPriceForRegion]);

  const selectedRegionPrice = useMemo(() => {
    if (!selectedCardRegion) return null;
    return getPriceForRegion(selectedCardRegion, mapFuel);
  }, [selectedCardRegion, mapFuel, getPriceForRegion]);

  const markerPercent = useMemo(() => {
    if (selectedRegionPrice === null || selectedRegionPrice <= 0 || maxPrice === minPrice) return null;
    const pct = ((selectedRegionPrice - minPrice) / (maxPrice - minPrice)) * 100;
    return Math.max(0, Math.min(100, pct));
  }, [selectedRegionPrice, minPrice, maxPrice]);

  const applyMapColors = useCallback(
    (rootNode: Element | null, fuelMode: MapFuelMode, min: number, max: number, isLight: boolean) => {
      if (!rootNode) return;
      const defaultStroke = isLight ? '#ffffff' : '#0a0a0c';
      const paths = rootNode.querySelectorAll<SVGPathElement>('path');

      paths.forEach((path) => {
        if (path.id === 'map-hover-overlay' || path.id === 'map-selected-overlay') return;

        const code = resolveRegionCode(path);
        const info = ALL_RUSSIA_REGIONS[code];

        if (info) {
          const price = getPriceForRegion(info, fuelMode);
          if (price > 0) {
            path.setAttribute('fill', getRegionColor(price, min, max, isLight));
          } else {
            path.setAttribute('fill', isLight ? '#e2e8f0' : '#27272a');
          }
        } else {
          path.setAttribute('fill', isLight ? '#e2e8f0' : '#27272a');
        }

        path.setAttribute('stroke', defaultStroke);
        path.setAttribute('stroke-width', isLight ? '0.85' : '0.75');
      });
    },
    [getPriceForRegion]
  );

  const updateSelectedOverlay = useCallback((regionId: string | null) => {
    const mapNode = mapContainerRef.current;
    if (!mapNode) return;
    const selectedOverlay = mapNode.querySelector<SVGPathElement>('#map-selected-overlay');
    if (!selectedOverlay) return;

    if (!regionId) {
      selectedOverlay.style.display = 'none';
      return;
    }

    const paths = mapNode.querySelectorAll<SVGPathElement>('path');
    let targetPath: SVGPathElement | null = null;

    for (let i = 0; i < paths.length; i++) {
      if (resolveRegionCode(paths[i]) === regionId) {
        targetPath = paths[i];
        break;
      }
    }

    if (targetPath) {
      const d = targetPath.getAttribute('d');
      if (d) {
        selectedOverlay.setAttribute('d', d);
        selectedOverlay.setAttribute('stroke', theme === 'light' ? '#0f172a' : '#ffffff');
        selectedOverlay.setAttribute('stroke-width', '2.2');
        selectedOverlay.style.display = 'block';
      }
    }
  }, [theme]);

  useEffect(() => {
    const mapNode = mapContainerRef.current;
    const canvasNode = canvasRef.current;
    if (!mapNode || !canvasNode || svgLoadedRef.current) return;

    setIsLoading(true);
    setLoadError(null);

    fetch('/maps/russia.svg')
      .then((res) => {
        if (!res.ok) throw new Error(`Файл russia.svg не найден (HTTP ${res.status})`);
        return res.text();
      })
      .then((svgText) => {
        mapNode.innerHTML = svgText;
        const svg = mapNode.querySelector('svg');
        if (!svg) throw new Error('Файл не содержит валидного тега <svg>');

        svg.setAttribute('class', 'w-full h-full object-contain cursor-pointer select-none');
        svg.setAttribute('viewBox', '0 0 1000 600');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

        const selectedOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        selectedOverlay.setAttribute('id', 'map-selected-overlay');
        selectedOverlay.setAttribute('fill', 'none');
        selectedOverlay.setAttribute('pointer-events', 'none');
        selectedOverlay.setAttribute('stroke-linejoin', 'round');
        selectedOverlay.setAttribute('stroke-linecap', 'round');
        selectedOverlay.style.display = 'none';
        svg.appendChild(selectedOverlay);

        const hoverOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        hoverOverlay.setAttribute('id', 'map-hover-overlay');
        hoverOverlay.setAttribute('fill', 'none');
        hoverOverlay.setAttribute('pointer-events', 'none');
        hoverOverlay.setAttribute('stroke-linejoin', 'round');
        hoverOverlay.setAttribute('stroke-linecap', 'round');
        hoverOverlay.style.display = 'none';
        svg.appendChild(hoverOverlay);

        applyMapColors(svg, mapFuel, minPrice, maxPrice, theme === 'light');

        let currentHoverPath: SVGPathElement | null = null;
        const paths = svg.querySelectorAll<SVGPathElement>('path');

        paths.forEach((path) => {
          if (path.id === 'map-hover-overlay' || path.id === 'map-selected-overlay') return;

          path.addEventListener('mouseenter', (e: MouseEvent) => {
            const currentCode = resolveRegionCode(path);
            const currentInfo = ALL_RUSSIA_REGIONS[currentCode];

            if (selectedCardRegionRef.current && selectedCardRegionRef.current.id === currentCode) {
              setTooltip(null);
              return;
            }

            if (currentHoverPath && currentHoverPath !== path) {
              currentHoverPath.style.filter = 'none';
            }
            currentHoverPath = path;
            path.style.filter = 'brightness(1.15)';

            const d = path.getAttribute('d');
            if (d) {
              hoverOverlay.setAttribute('d', d);
              hoverOverlay.setAttribute('stroke', theme === 'light' ? '#0f172a' : '#ffffff');
              hoverOverlay.setAttribute('stroke-width', '1.8');
              hoverOverlay.style.display = 'block';
            }

            if (currentInfo) {
              const bounds = canvasNode.getBoundingClientRect();
              setTooltip({
                region: currentInfo,
                x: e.clientX - bounds.left,
                y: e.clientY - bounds.top,
              });
            }
          });

          path.addEventListener('mousemove', (e: MouseEvent) => {
            const currentCode = resolveRegionCode(path);
            const currentInfo = ALL_RUSSIA_REGIONS[currentCode];

            if (selectedCardRegionRef.current && selectedCardRegionRef.current.id === currentCode) {
              setTooltip(null);
              return;
            }
            if (!currentInfo) return;

            const bounds = canvasNode.getBoundingClientRect();
            setTooltip({
              region: currentInfo,
              x: e.clientX - bounds.left,
              y: e.clientY - bounds.top,
            });
          });

          path.addEventListener('mouseleave', () => {
            path.style.filter = 'none';
            if (currentHoverPath === path) {
              currentHoverPath = null;
              hoverOverlay.style.display = 'none';
              setTooltip(null);
            }
          });

          path.addEventListener('click', () => {
            const currentCode = resolveRegionCode(path);
            const currentInfo = ALL_RUSSIA_REGIONS[currentCode];

            if (currentInfo) {
              setSelectedCardRegion(currentInfo);
              setSelectedRegion(currentInfo.id);

              setTooltip(null);
              hoverOverlay.style.display = 'none';

              const d = path.getAttribute('d');
              if (d) {
                selectedOverlay.setAttribute('d', d);
                selectedOverlay.setAttribute('stroke', theme === 'light' ? '#0f172a' : '#ffffff');
                selectedOverlay.setAttribute('stroke-width', '2.2');
                selectedOverlay.style.display = 'block';
              }
            }
          });
        });

        svg.addEventListener('mouseleave', () => {
          if (currentHoverPath) {
            currentHoverPath.style.filter = 'none';
            currentHoverPath = null;
          }
          hoverOverlay.style.display = 'none';
          setTooltip(null);
        });

        svgLoadedRef.current = true;
        setIsLoading(false);
      })
      .catch((err: Error) => {
        console.error('Ошибка загрузки карты РФ:', err);
        setLoadError(err.message);
        setIsLoading(false);
      });
  }, [theme, mapFuel, minPrice, maxPrice, applyMapColors, setSelectedRegion]);

  useEffect(() => {
    const mapNode = mapContainerRef.current;
    if (!mapNode || !svgLoadedRef.current) return;

    applyMapColors(mapNode, mapFuel, minPrice, maxPrice, theme === 'light');

    if (selectedCardRegion) {
      updateSelectedOverlay(selectedCardRegion.id);
    }
  }, [theme, mapFuel, minPrice, maxPrice, selectedCardRegion, applyMapColors, updateSelectedOverlay]);

  // Умный расчёт координат тултипа с защитой от вылета за границы
  const getTooltipStyle = () => {
    if (!tooltip || !canvasRef.current) return {};
    const containerWidth = canvasRef.current.clientWidth;
    const containerHeight = canvasRef.current.clientHeight;

    // Горизонталь: сдвиг влево у правого края
    const isRightEdge = tooltip.x > containerWidth - 280;
    let posX = isRightEdge ? tooltip.x - 275 : tooltip.x + 16;
    if (posX < 12) posX = 12;

    // Вертикаль: если курсор в нижней части (южные регионы), ПЕРЕВОРАЧИВАЕМ ТУЛТИП НАВЕРХ
    const isBottomEdge = tooltip.y > containerHeight - 250;
    let posY = isBottomEdge ? tooltip.y - 235 : tooltip.y + 12;
    if (posY < 12) posY = 12;

    return {
      left: `${posX}px`,
      top: `${posY}px`,
    };
  };

  const fuelLabels: Record<MapFuelMode, string> = {
    ai92: 'АИ-92',
    ai95: 'АИ-95',
    ai100: 'АИ-100',
    dt: 'Дизель (ДТ)',
  };

  const isLight = theme === 'light';
  const legendGradient = isLight
    ? 'linear-gradient(to right, #fed7aa, #e11d48, #881337)'
    : 'linear-gradient(to right, #fb923c, #be123c, #4c0519)';

  const handleCloseCard = () => {
    setSelectedCardRegion(null);
    updateSelectedOverlay(null);
    setSelectedRegion('');
  };

  const handleScrollToStations = () => {
    const target =
      document.getElementById('region-city-bar') ||
      document.getElementById('stations-section') ||
      document.querySelector("[class*='RegionCityBar_container']") ||
      document.querySelector("[class*='container']");

    if (target) {
      const yOffset = -24;
      const y = target.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      window.scrollTo({
        top: window.innerHeight * 0.85,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section className={styles.section}>
      <div className={styles.controlsBar}>
        <div>
          <h2 className={styles.title}>
            Цены на топливо по субъектам РФ ({fuelLabels[mapFuel]})
          </h2>
          <p className={styles.subtitle}>
            Интерактивная карта 89 регионов. Нажмите на субъект для открытия карточки с ценами
          </p>
        </div>

        <div className={styles.fuelChipsGroup}>
          {(['ai92', 'ai95', 'ai100', 'dt'] as MapFuelMode[]).map((mode) => (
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

      <div ref={canvasRef} className={`rf-map ${styles.canvas}`}>
        {isLoading && (
          <div className={styles.loader}>
            <span className={styles.spinner} />
            Загрузка карты России...
          </div>
        )}

        {loadError && (
          <div className={styles.error}>Ошибка загрузки: {loadError}</div>
        )}

        <div
          ref={mapContainerRef}
          className="w-full h-full flex items-center justify-center pointer-events-auto"
        />

        <div className={styles.gradientLegend}>
          <span className={styles.legendFuelLabel}>{fuelLabels[mapFuel]}:</span>
          <div className={styles.legendBarWrapper}>
            <span className={styles.legendPriceVal}>{minPrice.toFixed(2)} ₽</span>

            <div className={styles.legendBar} style={{ background: legendGradient }}>
              {markerPercent !== null && (
                <div
                  className={styles.legendMarker}
                  style={{ left: `${markerPercent}%` }}
                >
                  <div className={styles.legendMarkerBadge}>
                    {selectedRegionPrice ? `${selectedRegionPrice.toFixed(2)} ₽` : '—'}
                  </div>
                  <div className={styles.legendMarkerPin} />
                </div>
              )}
            </div>

            <span className={styles.legendPriceVal}>{maxPrice.toFixed(2)} ₽</span>
          </div>
        </div>

        {/* Тултип при наведении (защищен от вылета за край и перехвата мыши) */}
        {tooltip && (!selectedCardRegion || selectedCardRegion.id !== tooltip.region.id) && (
          <div
            className={styles.tooltip}
            style={{
              ...getTooltipStyle(),
              pointerEvents: 'none',
              zIndex: 9999,
            }}
          >
            <div className={styles.tooltipHeader}>
              <h4 className={styles.regionTitle}>{tooltip.region.name}</h4>
            </div>

            <div className={styles.priceList}>
              <div className={`${styles.priceRow} ${mapFuel === 'ai92' ? styles.priceRowActive : ''}`}>
                <span className={styles.priceLabel}>АИ-92</span>
                <span className={styles.priceVal}>{formatPrice(tooltip.region.prices.ai92)}</span>
              </div>
              <div className={`${styles.priceRow} ${mapFuel === 'ai95' ? styles.priceRowActive : ''}`}>
                <span className={styles.priceLabel}>АИ-95</span>
                <span className={styles.priceVal}>{formatPrice(tooltip.region.prices.ai95)}</span>
              </div>
              <div className={`${styles.priceRow} ${mapFuel === 'ai100' ? styles.priceRowActive : ''}`}>
                <span className={styles.priceLabel}>АИ-100</span>
                <span className={styles.priceVal}>
                  {formatPrice(tooltip.region.prices.ai100 || (tooltip.region.prices.ai95 > 0 ? tooltip.region.prices.ai95 * 1.18 : 0))}
                </span>
              </div>
              <div className={`${styles.priceRow} ${mapFuel === 'dt' ? styles.priceRowActive : ''}`}>
                <span className={styles.priceLabel}>Дизель</span>
                <span className={styles.priceVal}>{formatPrice(tooltip.region.prices.dt)}</span>
              </div>

              <div className={styles.trendMeta}>
                <span>Индексы ОМТ на {OMT_DATE}</span>
              </div>
            </div>

            <div className={styles.clickHint}>
              <span>Нажмите, чтобы открыть дополнительную информацию</span>
            </div>
          </div>
        )}

        <AnimatePresence>
          {selectedCardRegion && (
            <motion.div
              drag
              dragMomentum={false}
              dragElastic={0}
              dragConstraints={canvasRef}
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.15 }}
              className={styles.floatingCard}
            >
              <div className={styles.cardDragHeader}>
                <div className={styles.cardTitleBlock}>
                  <h3 className={styles.cardTitle}>{selectedCardRegion.name}</h3>
                  <div className={styles.cardDate}>Данные на {OMT_DATE} · Индексы ОМТ</div>
                </div>
                <button
                  type="button"
                  onClick={handleCloseCard}
                  className={styles.cardCloseBtn}
                  title="Закрыть"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className={styles.sectionHeading}>Текущие цены:</div>

              <div className={styles.cardPricesGrid}>
                <div className={`${styles.cardPriceTile} ${mapFuel === 'ai92' ? styles.cardPriceTileActive : ''}`}>
                  <div className={styles.tileLabel}>АИ-92</div>
                  <div className={styles.tilePrice}>{formatPrice(selectedCardRegion.prices.ai92)}</div>
                </div>

                <div className={`${styles.cardPriceTile} ${mapFuel === 'ai95' ? styles.cardPriceTileActive : ''}`}>
                  <div className={styles.tileLabel}>АИ-95</div>
                  <div className={styles.tilePrice}>{formatPrice(selectedCardRegion.prices.ai95)}</div>
                </div>

                <div className={`${styles.cardPriceTile} ${mapFuel === 'ai100' ? styles.cardPriceTileActive : ''}`}>
                  <div className={styles.tileLabel}>АИ-100</div>
                  <div className={styles.tilePrice}>
                    {formatPrice(selectedCardRegion.prices.ai100 || (selectedCardRegion.prices.ai95 > 0 ? selectedCardRegion.prices.ai95 * 1.18 : 0))}
                  </div>
                </div>

                <div className={`${styles.cardPriceTile} ${mapFuel === 'dt' ? styles.cardPriceTileActive : ''}`}>
                  <div className={styles.tileLabel}>Дизель</div>
                  <div className={styles.tilePrice}>{formatPrice(selectedCardRegion.prices.dt)}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleScrollToStations}
                className={styles.goToStationsBtn}
              >
                <span>Найти АЗС с бензином</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default MacroSvgMap;