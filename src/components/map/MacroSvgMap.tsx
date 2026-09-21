// src/components/map/MacroSvgMap.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useFuelStore } from '../../store/useFuelStore';
import { ALL_RUSSIA_REGIONS, RegionPriceInfo } from '../../data/allRegionsData';
import { AlertCircle, Info, CheckCircle, TrendingUp, ZoomIn } from 'lucide-react';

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

    // Загрузка локального SVG из корневой папки public/maps/russia.svg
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

        // Применяем геометрию и контейнерные классы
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

          // Базовая раскраска по схеме NoFuel
          if (info) {
            if (activeTab === 'restrictions') {
              if (info.restriction === 'full') {
                path.setAttribute('fill', '#b91c1c'); // 36 полные ограничения
              } else if (info.restriction === 'partial') {
                path.setAttribute('fill', '#f87171'); // 40 частичные ограничения
              } else {
                path.setAttribute('fill', '#475569'); // Свободный отпуск
              }
            } else {
              // Режим средних розничных цен на бензин АИ-95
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

          // Ховер-эффект и перемещение плавающего тултипа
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

          // Клик: переключение камеры на АЗС города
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
    <div className="relative w-full bg-[#121316] border border-[#27272a] rounded-2xl p-4 md:p-6 overflow-hidden">
      {/* Верхняя строка управления картой */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-[#27272a] pb-4">
        <div>
          <h2 className="text-base md:text-lg font-bold text-white tracking-tight">
            Топливный кризис? Цены на бензин и ограничения по регионам РФ[cite: 18]
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Интерактивная карта 89 субъектов. Наведите курсор на субъект для просмотра цен или нажмите для перехода к АЗС[cite: 15, 18]
          </p>
        </div>

        {/* Переключатель Ограничения / Цены */}
        <div className="flex items-center gap-1 bg-[#18181b] p-1 rounded-xl border border-zinc-800 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('restrictions')}
            className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeTab === 'restrictions'
                ? 'bg-red-700 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Ограничения[cite: 18]
          </button>
          <button
            onClick={() => setActiveTab('prices')}
            className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeTab === 'prices'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Цены[cite: 18]
          </button>
        </div>
      </div>

      {/* Легенда категорий кризиса */}
      <div className="flex items-center gap-4 text-xs mb-3 text-zinc-300">
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-3 h-3 rounded-full bg-[#b91c1c]"></span>
          36 полные[cite: 18]
        </span>
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-3 h-3 rounded-full bg-[#f87171]"></span>
          40 частичные[cite: 18]
        </span>
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-3 h-3 rounded-full bg-[#475569]"></span>
          без ограничений[cite: 18]
        </span>
      </div>

      {/* Контейнер векторной карты */}
      <div className="rf-map relative w-full h-[420px] md:h-[580px] bg-[#090a0c] rounded-xl border border-zinc-800/80 flex items-center justify-center overflow-hidden">
        {isLoading && (
          <div className="text-zinc-500 text-xs flex items-center gap-2">
            <span className="animate-spin rounded-full h-4 w-4 border-2 border-emerald-500 border-t-transparent"></span>
            Загрузка контуров регионов...
          </div>
        )}

        {loadError && (
          <div className="text-red-400 text-xs text-center px-4">
            Ошибка загрузки: {loadError}
          </div>
        )}

        <div
          ref={containerRef}
          className="w-full h-full flex items-center justify-center"
        />

        {/* Всплывающий тултип цен ОМТ benzup.ru */}
        {tooltip && (
          <div
            className="absolute z-30 pointer-events-none bg-[#18181b]/95 border border-zinc-700 shadow-2xl rounded-2xl p-4 w-60 backdrop-blur-md transition-all duration-75"
            style={{
              left: `${Math.min(tooltip.x + 20, 290)}px`,
              top: `${Math.min(tooltip.y + 20, 280)}px`,
            }}
          >
            <div className="flex items-center justify-between border-b border-zinc-700 pb-2 mb-2">
              <span className="font-bold text-sm text-white tracking-wide truncate max-w-[130px]">
                {tooltip.region.name}
              </span>
              {tooltip.region.restriction === 'full' && (
                <span className="text-[10px] bg-red-600/30 text-red-400 border border-red-500/40 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" /> полное[cite: 18]
                </span>
              )}
              {tooltip.region.restriction === 'partial' && (
                <span className="text-[10px] bg-amber-500/30 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <Info className="w-3 h-3 shrink-0" /> частичное[cite: 18]
                </span>
              )}
              {tooltip.region.restriction === 'none' && (
                <span className="text-[10px] bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 shrink-0" /> свободно[cite: 18]
                </span>
              )}
            </div>

            <div className="space-y-1.5 text-xs font-medium">
              <div className="flex items-center justify-between text-zinc-300">
                <span className="text-zinc-400">АИ-95</span>
                <span className="font-mono font-bold text-white">
                  {tooltip.region.prices.ai95.toFixed(2)} ₽
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-300">
                <span className="text-zinc-400">АИ-92</span>
                <span className="font-mono font-bold text-white">
                  {tooltip.region.prices.ai92.toFixed(2)} ₽
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-300">
                <span className="text-zinc-400">дизель</span>
                <span className="font-mono font-bold text-white">
                  {tooltip.region.prices.dt.toFixed(2)} ₽
                </span>
              </div>

              <div className="pt-2 flex items-center gap-1 text-[11px] text-zinc-400 border-t border-zinc-800">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Индексы ОМТ benzup.ru · 21.09.2026</span>[cite: 18]
              </div>
            </div>

            <div className="mt-2.5 text-[10px] text-sky-400 font-semibold text-center flex items-center justify-center gap-1">
              <ZoomIn className="w-3 h-3" />
              <span>Нажмите, чтобы открыть АЗС</span>[cite: 15]
            </div>
          </div>
        )}
      </div>
    </div>
  );
};