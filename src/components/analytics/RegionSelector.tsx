// src/components/analytics/RegionSelector.tsx
'use client';

import React from 'react';
import { useFuelStore } from '../../store/useFuelStore';
import { MapPin } from 'lucide-react';

export const RegionSelector: React.FC = () => {
  const { regions, selectedRegionId, setSelectedRegion, selectedCity, setSelectedCity } = useFuelStore();

  // Привязка доступных городов к регионам
  const getCitiesForRegion = (regionId: string): string[] => {
    switch (regionId) {
      case 'khmao-yugra':
        return ['Сургут', 'Нижневартовск'];
      case 'tyumen-obl':
        return ['Тюмень'];
      case 'sverdlovsk-obl':
        return ['Екатеринбург'];
      case 'moscow-region':
        return ['Москва'];
      default:
        return [];
    }
  };

  const availableCities = getCitiesForRegion(selectedRegionId);

  return (
    <nav className="w-full bg-[#0a0a0c] border-b border-[#27272a] px-4 py-3 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Горизонтальный скролл регионов для смартфонов, чипы для ПК */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs text-zinc-500 font-medium shrink-0 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-zinc-400" />
            Регион:
          </span>
          {regions.map((region) => {
            const isSelected = region.id === selectedRegionId;
            return (
              <button
                key={region.id}
                onClick={() => {
                  setSelectedRegion(region.id);
                  const cities = getCitiesForRegion(region.id);
                  if (cities.length > 0) setSelectedCity(cities[0]);
                }}
                className={`text-xs px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-zinc-100 text-zinc-950 border-white'
                    : 'bg-[#18181b] text-zinc-400 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {region.name}
              </button>
            );
          })}
        </div>

        {/* Выбор конкретного города */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500 font-medium shrink-0">Город:</span>
          <div className="flex items-center gap-1.5">
            {availableCities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`text-xs px-3 py-1 rounded-md font-medium transition-all ${
                  selectedCity === city
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};