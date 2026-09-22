'use client';

import React from 'react';
import { useFuelStore } from '../../store/useFuelStore';
import { FuelType } from '../../types/fuel';
import { Fuel, CheckCircle2, SlidersHorizontal } from 'lucide-react';

interface FuelOption {
  type: FuelType | 'all';
  label: string;
}

const FUEL_OPTIONS: FuelOption[] = [
  { type: 'all', label: 'Все виды' },
  { type: 'ai92', label: 'АИ-92' },
  { type: 'ai95', label: 'АИ-95' },
  { type: 'ai98', label: 'АИ-98' },
  { type: 'ai100', label: 'АИ-100' },
  { type: 'dt', label: 'Дизель (ДТ)' },
  { type: 'gas', label: 'Газ' },
];

export const FuelFilterBar: React.FC = () => {
  const { selectedFuel, setSelectedFuel, onlyAvailable, toggleOnlyAvailable } = useFuelStore();

  return (
    <div className="w-full bg-[#121316] border border-[#27272a] rounded-xl p-3 md:p-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Горизонтальный скролл марок бензина */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs text-zinc-500 font-semibold shrink-0 flex items-center gap-1 mr-1">
            <Fuel className="w-3.5 h-3.5 text-zinc-400" />
            Топливо:
          </span>

          {FUEL_OPTIONS.map((option) => {
            const isActive = selectedFuel === option.type;
            return (
              <button
                key={option.type}
                onClick={() => setSelectedFuel(option.type)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all border ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-sm'
                    : 'bg-[#18181b] text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Тумблер 100% аппаратного подтверждения */}
        <div className="flex items-center justify-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#27272a]">
          <button
            onClick={toggleOnlyAvailable}
            className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg font-medium transition-all border ${
              onlyAvailable
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60'
                : 'bg-[#18181b] text-zinc-500 border-zinc-800 hover:text-zinc-300'
            }`}
          >
            <CheckCircle2 className={`w-3.5 h-3.5 ${onlyAvailable ? 'text-emerald-400' : 'text-zinc-600'}`} />
            <span>Только в наличии (без сухих баков)</span>
          </button>
        </div>
      </div>
    </div>
  );
};