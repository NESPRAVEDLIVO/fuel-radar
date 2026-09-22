'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { StationAmenities } from '@/types/fuel';
import { Clock, Smartphone, UserCheck, Bot, Coffee } from 'lucide-react';
import styles from './AmenitiesFilter.module.css';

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
    <div className={styles.container}>
      <span className={styles.label}>
        Услуги:
      </span>
      {AMENITY_OPTIONS.map((item) => {
        const isSelected = Boolean(amenitiesFilter[item.key]);
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => toggleAmenityFilter(item.key)}
            className={`${styles.amenityBtn} ${isSelected ? styles.amenityBtnActive : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};