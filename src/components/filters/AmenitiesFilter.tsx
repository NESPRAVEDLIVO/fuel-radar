'use client';

import React from 'react';
import { useFuelStore } from '../../store/useFuelStore';
import { StationAmenities } from '../../types/fuel';
import { Clock, Smartphone, UserCheck, Bot, Coffee, ShieldCheck } from 'lucide-react';

interface AmenityOption {
  key: keyof StationAmenities;
  label: string;
  icon: React.ReactNode;
}

const AMENITY_OPTIONS: AmenityOption[] = [
  { key: 'is24Hours', label: 'Круглосуточно', icon: <Clock className="w-3.5 h-3.5" /> },
  { key: 'paymentFromCar', label: 'Оплата из машины', icon: <Smartphone className="w-3.5 h-3.5" /> },
  { key: 'hasAttendant', label: 'Заправщик', icon: <UserCheck className="w-3.5 h-3.5" /> },
  { key: 'isAutoStation', label: 'АЗС-робот', icon: <Bot className="w-3.5 h-3.5" /> },
  { key: 'cafe', label: 'Кафе', icon: <Coffee className="w-3.5 h-3.5" /> },
];

export const AmenitiesFilter: React.FC = () => {
  const { amenitiesFilter, toggleAmenityFilter } = useFuelStore();

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
      <span className="text-xs text-zinc-500 font-semibold shrink-0 mr-1">
        Услуги:
      </span>
      {AMENITY_OPTIONS.map((item) => {
        const isSelected = Boolean(amenitiesFilter[item.key]);
        return (
          <button
            key={item.key}
            onClick={() => toggleAmenityFilter(item.key)}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all border ${
              isSelected
                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                : 'bg-[#18181b] text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};