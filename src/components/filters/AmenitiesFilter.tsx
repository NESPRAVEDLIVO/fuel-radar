// src/components/filters/AmenitiesFilter.tsx
'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { StationAmenities } from '@/types/fuel';
import { CreditCard } from 'lucide-react';
import styles from './AmenitiesFilter.module.css';

interface AmenityOption {
  key: keyof StationAmenities;
  label: string;
  icon: React.ReactNode;
}

const AMENITY_OPTIONS: AmenityOption[] = [
  {
    key: 'paymentInCar',
    label: 'Оплата топлива онлайн / из авто',
    icon: <CreditCard className="w-3.5 h-3.5" />,
  },
];

export const AmenitiesFilter: React.FC = () => {
  const { amenitiesFilter, toggleAmenityFilter } = useFuelStore();

  return (
    <div className={styles.container}>
      {AMENITY_OPTIONS.map((item) => {
        const isActive = Boolean(amenitiesFilter[item.key]);
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => toggleAmenityFilter(item.key)}
            className={`${styles.amenityChip} ${isActive ? styles.amenityChipActive : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};