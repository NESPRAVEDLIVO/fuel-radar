// src/components/map/MacroSvgMap.tsx
'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFuelStore } from '@/store/useFuelStore';
import {
  ALL_RUSSIA_REGIONS,
  RegionPriceInfo,
  OMT_DATE,
  getRegionInfoFromSvgPath,
} from '@/data/allRegionsData';
import { REGION_CITIES_MAP } from '@/data/citiesData';
import { X } from 'lucide-react';
import styles from './MacroSvgMap.module.css';

type MapFuelMode = 'ai92' | 'ai95' | 'ai100' | 'dt' | 'sug' | 'kpg';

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

function formatPrice(val?: number | null): string {
  if (val === null || val === undefined || val <= 0 || isNaN(val)) return '—';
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

  // Подключаем регион, город и топливо из стора для двусторонней синхронизации
  const {
    theme,
    selectedRegionId,
    selectedRegion,
    selectedCity,
    selectedFuel,
    setSelectedRegion,
    setSelectedFuel,
  } = useFuelStore();
  const activeRegionId = selectedRegionId || selectedRegion || '';

  // Синхронизация режима карты с выбранным в сторе топливом
  useEffect(() => {
    if (
      selectedFuel === 'ai92' ||
      selectedFuel === 'ai95' ||
      selectedFuel === 'ai100' ||
      selectedFuel === 'dt' ||
      selectedFuel === 'sug' ||
      selectedFuel === 'kpg'
    ) {
      setMapFuel(selectedFuel);
    }
  }, [selectedFuel]);

  const hasFuelData = useMemo(() => {
    if (!selectedCardRegion) return false;
    const { ai92 = 0, ai95 = 0, ai100 = 0, dt = 0, sug = 0, kpg = 0 } = selectedCardRegion.prices || {};
    return (
      ai92 > 0 ||
      ai95 > 0 ||
      ai100 > 0 ||
      dt > 0 ||
      (typeof sug === 'number' && sug > 0) ||
      (typeof kpg === 'number' && kpg > 0)
    );
  }, [selectedCardRegion]);

  const getPriceForRegion = useCallback((info: RegionPriceInfo, mode: MapFuelMode): number => {
    if (mode === 'ai92') return info.prices.ai92;
    if (mode === 'ai95') return info.prices.ai95;
    if (mode === 'ai100') return info.prices.ai100 || (info.prices.ai95 > 0 ? Number((info.prices.ai95 * 1.18).toFixed(2)) : 0);
    if (mode === 'dt') return info.prices.dt;
    if (mode === 'sug') return typeof info.prices.sug === 'number' && info.prices.sug > 0 ? info.prices.sug : 0;
    if (mode === 'kpg') return typeof info.prices.kpg === 'number' && info.prices.kpg > 0 ? info.prices.kpg : 0;
    return info.prices.ai95;
  }, []);

  const { minPrice, maxPrice } = useMemo(() => {
    const values: number[] = [];
    Object.values(ALL_RUSSIA_REGIONS).forEach((item) => {
      const p = getPriceForRegion(item, mapFuel);
      if (p > 0) values.push(p);
    });

    if (values.length === 0) {
      if (mapFuel === 'sug' || mapFuel === 'kpg') {
        return { minPrice: 20, maxPrice: 50 };
      }
      return { minPrice: 60, maxPrice: 90 };
    }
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

        const info = getRegionInfoFromSvgPath(path);
        const price = getPriceForRegion(info, fuelMode);

        if (price > 0) {
          path.setAttribute('fill', getRegionColor(price, min, max, isLight));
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
    const regName = ALL_RUSSIA_REGIONS[regionId]?.name;

    for (let i = 0; i < paths.length; i++) {
      const info = getRegionInfoFromSvgPath(paths[i]);
      if (info.id === regionId || (regName && info.name === regName)) {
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

  // Синхронизация выбора региона со стором (поиск в RegionCityBar или клик по чипсам)
  useEffect(() => {
    if (!svgLoadedRef.current) return;

    let targetId = activeRegionId;

    // Если код региона в сторе пуст, но выбран город — определяем регион по городу
    if (!targetId && selectedCity) {
      for (const [rId, cList] of Object.entries(REGION_CITIES_MAP)) {
        if (cList.some((c) => c.name.toLowerCase() === selectedCity.toLowerCase())) {
          targetId = rId;
          break;
        }
      }
    }

    if (targetId) {
      const regionInfo = ALL_RUSSIA_REGIONS[targetId];
      if (regionInfo) {
        setSelectedCardRegion(regionInfo);
        updateSelectedOverlay(regionInfo.id);
      }
    } else {
      setSelectedCardRegion(null);
      updateSelectedOverlay(null);
    }
  }, [activeRegionId, selectedCity, updateSelectedOverlay]);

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
            const currentInfo = getRegionInfoFromSvgPath(path);

            if (selectedCardRegionRef.current && selectedCardRegionRef.current.id === currentInfo.id) {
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

            const bounds = canvasNode.getBoundingClientRect();
            setTooltip({
              region: currentInfo,
              x: e.clientX - bounds.left,
              y: e.clientY - bounds.top,
            });
          });

          path.addEventListener('mousemove', (e: MouseEvent) => {
            const currentInfo = getRegionInfoFromSvgPath(path);

            if (selectedCardRegionRef.current && selectedCardRegionRef.current.id === currentInfo.id) {
              setTooltip(null);
              return;
            }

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
            const currentInfo = getRegionInfoFromSvgPath(path);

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

        // Если при загрузке SVG в сторе уже выбран регион/город — сразу подсвечиваем его
        const storeState = useFuelStore.getState();
        let initRegId = storeState.selectedRegionId || storeState.selectedRegion;
        if (!initRegId && storeState.selectedCity) {
          for (const [rId, cList] of Object.entries(REGION_CITIES_MAP)) {
            if (cList.some((c) => c.name.toLowerCase() === storeState.selectedCity.toLowerCase())) {
              initRegId = rId;
              break;
            }
          }
        }

        if (initRegId && ALL_RUSSIA_REGIONS[initRegId]) {
          setSelectedCardRegion(ALL_RUSSIA_REGIONS[initRegId]);
          setTimeout(() => {
            updateSelectedOverlay(initRegId);
          }, 40);
        }
      })
      .catch((err: Error) => {
        console.error('Ошибка загрузки карты РФ:', err);
        setLoadError(err.message);
        setIsLoading(false);
      });
  }, [theme, mapFuel, minPrice, maxPrice, applyMapColors, setSelectedRegion, updateSelectedOverlay]);

  useEffect(() => {
    const mapNode = mapContainerRef.current;
    if (!mapNode || !svgLoadedRef.current) return;

    applyMapColors(mapNode, mapFuel, minPrice, maxPrice, theme === 'light');

    if (selectedCardRegion) {
      updateSelectedOverlay(selectedCardRegion.id);
    } else if (activeRegionId) {
      updateSelectedOverlay(activeRegionId);
    }
  }, [theme, mapFuel, minPrice, maxPrice, selectedCardRegion, activeRegionId, applyMapColors, updateSelectedOverlay]);

  const getTooltipStyle = () => {
    if (!tooltip || !canvasRef.current) return {};
    const containerWidth = canvasRef.current.clientWidth;
    const containerHeight = canvasRef.current.clientHeight;

    const isRightEdge = tooltip.x > containerWidth - 280;
    let posX = isRightEdge ? tooltip.x - 275 : tooltip.x + 16;
    if (posX < 12) posX = 12;

    const isBottomEdge = tooltip.y > containerHeight - 300;
    let posY = isBottomEdge ? tooltip.y - 285 : tooltip.y + 12;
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
    sug: 'СУГ',
    kpg: 'КПГ',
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
    setSelectedFuel(mapFuel);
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
          {(['ai92', 'ai95', 'ai100', 'dt', 'sug', 'kpg'] as MapFuelMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setMapFuel(mode);
                setSelectedFuel(mode);
              }}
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

        <p className={styles.omtInfoText}>
          ОМТ — это региональные индексы розничных цен на топливо
        </p>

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

        {/* Тултип при наведении */}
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
              <div className={`${styles.priceRow} ${mapFuel === 'sug' ? styles.priceRowActive : ''}`}>
                <span className={styles.priceLabel}>СУГ</span>
                <span className={styles.priceVal}>{formatPrice(tooltip.region.prices.sug)}</span>
              </div>
              <div className={`${styles.priceRow} ${mapFuel === 'kpg' ? styles.priceRowActive : ''}`}>
                <span className={styles.priceLabel}>КПГ</span>
                <span className={styles.priceVal}>{formatPrice(tooltip.region.prices.kpg)}</span>
              </div>

              <div className={styles.trendMeta}>
                <span>
                  {tooltip.region.prices.ai92 > 0 ||
                  tooltip.region.prices.ai95 > 0 ||
                  tooltip.region.prices.dt > 0 ||
                  (typeof tooltip.region.prices.sug === 'number' && tooltip.region.prices.sug > 0) ||
                  (typeof tooltip.region.prices.kpg === 'number' && tooltip.region.prices.kpg > 0)
                    ? `Индексы ОМТ на ${OMT_DATE}`
                    : 'Данные отсутствуют'}
                </span>
              </div>
            </div>

            <div className={styles.clickHint}>
              <span>Нажмите, чтобы открыть дополнительную информацию</span>
            </div>
          </div>
        )}

        {/* Карточка по клику или выбору из поиска */}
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
                  <div className={styles.cardDate}>
                    {hasFuelData ? `Данные на ${OMT_DATE} · Индексы ОМТ` : 'Данные отсутствуют · Индексы ОМТ'}
                  </div>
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
                <button
                  type="button"
                  onClick={() => {
                    setMapFuel('ai92');
                    setSelectedFuel('ai92');
                  }}
                  className={`${styles.cardPriceTile} ${mapFuel === 'ai92' ? styles.cardPriceTileActive : ''}`}
                >
                  <div className={styles.tileLabel}>АИ-92</div>
                  <div className={styles.tilePrice}>{formatPrice(selectedCardRegion.prices.ai92)}</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMapFuel('ai95');
                    setSelectedFuel('ai95');
                  }}
                  className={`${styles.cardPriceTile} ${mapFuel === 'ai95' ? styles.cardPriceTileActive : ''}`}
                >
                  <div className={styles.tileLabel}>АИ-95</div>
                  <div className={styles.tilePrice}>{formatPrice(selectedCardRegion.prices.ai95)}</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMapFuel('ai100');
                    setSelectedFuel('ai100');
                  }}
                  className={`${styles.cardPriceTile} ${mapFuel === 'ai100' ? styles.cardPriceTileActive : ''}`}
                >
                  <div className={styles.tileLabel}>АИ-100</div>
                  <div className={styles.tilePrice}>
                    {formatPrice(selectedCardRegion.prices.ai100 || (selectedCardRegion.prices.ai95 > 0 ? selectedCardRegion.prices.ai95 * 1.18 : 0))}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMapFuel('dt');
                    setSelectedFuel('dt');
                  }}
                  className={`${styles.cardPriceTile} ${mapFuel === 'dt' ? styles.cardPriceTileActive : ''}`}
                >
                  <div className={styles.tileLabel}>Дизель</div>
                  <div className={styles.tilePrice}>{formatPrice(selectedCardRegion.prices.dt)}</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMapFuel('sug');
                    setSelectedFuel('sug');
                  }}
                  className={`${styles.cardPriceTile} ${mapFuel === 'sug' ? styles.cardPriceTileActive : ''}`}
                >
                  <div className={styles.tileLabel}>СУГ</div>
                  <div className={styles.tilePrice}>{formatPrice(selectedCardRegion.prices.sug)}</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMapFuel('kpg');
                    setSelectedFuel('kpg');
                  }}
                  className={`${styles.cardPriceTile} ${mapFuel === 'kpg' ? styles.cardPriceTileActive : ''}`}
                >
                  <div className={styles.tileLabel}>КПГ</div>
                  <div className={styles.tilePrice}>{formatPrice(selectedCardRegion.prices.kpg)}</div>
                </button>
              </div>

              <button
                type="button"
                disabled={!hasFuelData}
                onClick={hasFuelData ? handleScrollToStations : undefined}
                className={styles.goToStationsBtn}
                style={
                  !hasFuelData
                    ? {
                        opacity: 0.35,
                        cursor: 'not-allowed',
                        filter: 'grayscale(1)',
                      }
                    : undefined
                }
                title={!hasFuelData ? 'Цены на топливо в данном регионе отсутствуют' : undefined}
              >
                <span>
                  {mapFuel === 'sug'
                    ? 'Найти АГЗС с СУГ'
                    : mapFuel === 'kpg'
                    ? 'Найти АГНКС с КПГ'
                    : mapFuel === 'dt'
                    ? 'Найти АЗС с ДТ'
                    : 'Найти АЗС с бензином'}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default MacroSvgMap;