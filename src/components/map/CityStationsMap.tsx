// src/components/map/CityStationsMap.tsx
'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { getCitiesForRegion } from '@/data/citiesData';
import { GasStation, FuelType } from '@/types/fuel';
import { getBrandIconSvg } from './stationIcons';
import { MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import styles from './CityStationsMap.module.css';

const FUEL_LABELS: Record<FuelType, string> = {
  ai92: 'АИ-92',
  ai95: 'АИ-95',
  ai98: 'АИ-98',
  ai100: 'АИ-100',
  dt: 'ДТ',
  gas: 'Газ',
};

export const CityStationsMap: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const [mapReady, setMapReady] = useState(false);

  const {
    selectedRegionId,
    selectedCity,
    selectedFuel,
    selectedBrand,
    getFilteredStations,
    setSelectedStation,
    selectedStationId,
  } = useFuelStore();

  const stations = getFilteredStations();

  const getCityCoordinates = useCallback((): [number, number] => {
    if (stations.length > 0 && stations[0].coordinates) {
      return stations[0].coordinates;
    }
    const cities = getCitiesForRegion(selectedRegionId, selectedCity);
    const target = cities.find((c) => c.name === selectedCity) || cities[0];
    return target ? [target.lat, target.lon] : [56.0153, 92.8932];
  }, [stations, selectedRegionId, selectedCity]);

  // Функция отрисовки меток АЗС
  const drawMarkers = useCallback(
    (L: any, markersLayer: any, stationList: GasStation[]) => {
      if (!markersLayer) return;
      markersLayer.clearLayers();

      const fuelName = FUEL_LABELS[selectedFuel] || selectedFuel.toUpperCase();

      stationList.forEach((station) => {
        const fuelItem = station.fuels.find((f) => f.type === selectedFuel);
        const isAvailable = Boolean(fuelItem?.isAvailable);
        const priceStr = fuelItem?.isAvailable
          ? `${fuelItem.price.toFixed(2)} ₽`
          : 'Нет данных';

        const isSelected = station.id === selectedStationId;
        const brandIconHtml = getBrandIconSvg(station.brand, isAvailable);

        const html = `
          <div class="${styles.tbankPin} ${isSelected ? styles.tbankPinActive : ''}">
            ${brandIconHtml}
            <div class="${styles.pinContent}">
              <span class="${styles.pinTitle}">${station.brand}</span>
              <div class="${styles.pinPriceRow}">
                <span class="${styles.pinFuelBadge}">${fuelName}</span>
                <span class="${styles.pinSeparator}">·</span>
                <span class="${isAvailable ? styles.pinPrice : styles.pinUnavailable}">${priceStr}</span>
              </div>
            </div>
          </div>
        `;

        const icon = L.divIcon({
          className: 'tbank-pin-wrapper',
          html,
          iconSize: [145, 36],
          iconAnchor: [16, 18],
        });

        const marker = L.marker(station.coordinates, { icon });

        marker.on('click', () => {
          setSelectedStation(station.id);
        });

        markersLayer.addLayer(marker);
      });
    },
    [selectedFuel, selectedStationId, setSelectedStation]
  );

  // 1. Инициализация карты и мгновенная расстановка пинов
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const L = (await import('leaflet')).default;
      if (!isMounted || !mapContainerRef.current) return;

      const center = getCityCoordinates();

      const map = L.map(mapContainerRef.current, {
        center,
        zoom: 12,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        subdomains: ['a', 'b', 'c'],
        maxZoom: 19,
      }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;

      // Отрисовываем маркеры сразу в момент готовности карты
      drawMarkers(L, markersGroup, stations);
      setMapReady(true);

      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 150);
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 2. Плавный перелет к новому городу
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const center = getCityCoordinates();
    mapInstanceRef.current.flyTo(center, 12, { duration: 0.9 });
  }, [selectedCity, selectedRegionId, getCityCoordinates]);

  // 3. Реактивное обновление меток при смене фильтра топлива или бренда
  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current || !markersLayerRef.current) return;

    import('leaflet').then((leafletModule) => {
      const L = leafletModule.default;
      drawMarkers(L, markersLayerRef.current, stations);
    });
  }, [mapReady, stations, selectedFuel, selectedBrand, selectedStationId, drawMarkers]);

  return (
    <div className={styles.mapWrapper}>
      <div className={styles.cityHeaderBadge}>
        <MapPin className="w-4 h-4 text-emerald-400" />
        <span>
          {selectedCity}: {stations.length} проверенных АЗС
        </span>
      </div>
      <div ref={mapContainerRef} className={styles.mapContainer} />
    </div>
  );
};

export default CityStationsMap;