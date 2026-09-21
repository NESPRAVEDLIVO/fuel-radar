// src/components/analytics/MacroRegionCard.tsx
'use client';

import React from 'react';
import { useFuelStore } from '../../store/useFuelStore';
import { FuelType } from '../../types/fuel';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

const fuelLabels: Record<FuelType, string> = {
  ai92: 'АИ-92',
  ai95: 'АИ-95',
  ai98: 'АИ-98',
  ai100: 'АИ-100',
  dt: 'Дизель (Дт)',
  gas: 'Газ (LPG)',
};

export const MacroRegionCard: React.FC = () => {
  const { regions, selectedRegionId } = useFuelStore();
  const region = regions.find((r) => r.id === selectedRegionId);

  if (!region) return null;

  return (
    <section className="w-full bg-[#121316] border border-[#27272a] rounded-xl p-4 md:p-6 mb-6">
      {/* Шапка карточки региона */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#27272a] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg md:text-xl font-bold text-white">{region.name}</h2>
            <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono">
              {region.code}
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Сводка цен оптового рынка (ОМТ) на дату: {region.lastUpdated}
          </p>
        </div>

        {/* Бейдж статуса ограничения */}
        <div>
          {region.restrictionLevel === 'full' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/30">
              <AlertCircle className="w-3.5 h-3.5" />
              Полные ограничения продажи
            </span>
          )}
          {region.restrictionLevel === 'partial' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <Info className="w-3.5 h-3.5" />
              Частичные лимиты отпуска
            </span>
          )}
          {region.restrictionLevel === 'none' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <CheckCircle className="w-3.5 h-3.5" />
              Ограничений нет
            </span>
          )}
        </div>
      </div>

      {/* Описание ограничений из СМИ */}
      {region.restrictionDetails && (
        <div className="bg-[#18181b] border border-zinc-800 rounded-lg p-3 my-4 text-xs md:text-sm text-zinc-300">
          <span className="text-zinc-500 font-semibold uppercase tracking-wider block text-[10px] mb-1">
            Оперативная сводка СМИ:
          </span>
          {region.restrictionDetails}
        </div>
      )}

      {/* Сетка средних розничных цен топлива */}
      <div>
        <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
          Средняя розничная стоимость топлива:
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 md:gap-3">
          {(Object.entries(region.averagePrices) as [FuelType, number][]).map(([type, price]) => (
            <div
              key={type}
              className="bg-[#18181b] border border-zinc-800 rounded-lg p-3 flex flex-col justify-between"
            >
              <span className="text-xs text-zinc-400">{fuelLabels[type] || type}</span>
              <span className="text-base md:text-lg font-bold font-mono text-white mt-1">
                {price.toFixed(2)} ₽
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};