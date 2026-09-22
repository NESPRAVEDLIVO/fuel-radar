// src/components/map/CityStationsMap.tsx
'use client';

import React, { useEffect, useRef } from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { getCitiesForRegion } from '@/data/citiesData';
import { GasStation } from '@/types/fuel';
import { getBrandIconSvg } from './stationIcons';
import { MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import styles from './CityStationsMap.module.css';

export const CityStationsMap: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);

  const {
    selectedRegionId,
    selectedCity,
    selectedFuel,
    getFilteredStations,
    setSelectedStation,
    selectedStationId,
  } = useFuelStore();

  const stations = getFilteredStations();

  const getCityCoordinates = (): [number, number] => {
    if (stations.length > 0 && stations[0].coordinates) {
      return stations[0].coordinates;
    }
    const cities = getCitiesForRegion(selectedRegionId, selectedCity);
    const target = cities.find((c) => c.name === selectedCity) || cities[0];
    return target ? [target.lat, target.lon] : [57.153, 65.5343];
  };

  const getDisplayPrice = (
    station: GasStation
  ): { priceStr: string; isAvailable: boolean } => {
    if (selectedFuel !== 'all') {
      const fuelItem = station.fuels.find((f) => f.type === selectedFuel);
      if (!fuelItem) return { priceStr: '—', isAvailable: false };
      return {
        priceStr: fuelItem.isAvailable ? `${fuelItem.price.toFixed(2)} ₽` : 'Нет данных',
        isAvailable: fuelItem.isAvailable,
      };
    }

    const defaultFuel = station.fuels.find((f) => f.type === 'ai95') || station.fuels[0];
    if (!defaultFuel) return { priceStr: '—', isAvailable: false };
    return {
      priceStr: defaultFuel.isAvailable
        ? `АИ-95 · ${defaultFuel.price.toFixed(2)} ₽`
        : 'Нет данных',
      isAvailable: defaultFuel.isAvailable,
    };
  };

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

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const center = getCityCoordinates();
    mapInstanceRef.current.flyTo(center, 12, { duration: 1.1 });
  }, [selectedCity, selectedRegionId]);

  useEffect(() => {
    async function renderMarkers() {
      if (!mapInstanceRef.current || !markersLayerRef.current) return;
      const L = (await import('leaflet')).default;

      markersLayerRef.current.clearLayers();

      stations.forEach((station) => {
        const { priceStr, isAvailable } = getDisplayPrice(station);
        const isSelected = station.id === selectedStationId;
        const brandIconHtml = getBrandIconSvg(station.brand, isAvailable);

        const html = `
          <div class="${styles.tbankPin} ${isSelected ? styles.tbankPinActive : ''}">
            ${brandIconHtml}
            <div class="${styles.pinContent}">
              <span class="${styles.pinTitle}">${station.brand}</span>
              <div class="${styles.pinPriceRow}">
                <span class="${isAvailable ? styles.pinPrice : styles.pinUnavailable}">${priceStr}</span>
              </div>
            </div>
          </div>
        `;

        const icon = L.divIcon({
          className: 'tbank-pin-wrapper',
          html,
          iconSize: [140, 36],
          iconAnchor: [16, 18],
        });

        const marker = L.marker(station.coordinates, { icon });

        marker.on('click', () => {
          setSelectedStation(station.id);
        });

        markersLayerRef.current.addLayer(marker);
      });
    }

    renderMarkers();
  }, [stations, selectedFuel, selectedStationId]);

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