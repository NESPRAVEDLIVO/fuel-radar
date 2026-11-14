// src/components/map/CityStationsMap.tsx
'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { getCitiesForRegion } from '@/data/citiesData';
import { GasStation, FuelType } from '@/types/fuel';
import { getBrandIconSvg } from './stationIcons';
import { escapeHtml } from '@/lib/security';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import styles from './CityStationsMap.module.css';

const FUEL_LABELS: Record<FuelType, string> = {
  ai92: 'АИ-92',
  ai95: 'АИ-95',
  ai98: 'АИ-98',
  ai100: 'АИ-100',
  dt: 'ДТ',
  gas: 'Газ',
  sug: 'Пропан',
  kpg: 'Метан',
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
    const cities = getCitiesForRegion(selectedRegionId, 30);
    const target = cities.find((c) => c.name === selectedCity) || cities[0];
    return target ? [target.lat, target.lon] : [56.0153, 92.8932];
  }, [stations, selectedRegionId, selectedCity]);

  // Отрисовка маркеров и их сборка в кластеры
  const drawMarkers = useCallback(
    (L: any, markersLayer: any, stationList: GasStation[]) => {
      if (!markersLayer) return;
      markersLayer.clearLayers();

      const fuelName = FUEL_LABELS[selectedFuel] || selectedFuel.toUpperCase();
      const markersToCluster: any[] = [];

      stationList.forEach((station) => {
        if (!station.coordinates || station.coordinates.length < 2) return;

        const fuelItem = station.fuels.find((f) => f.type === selectedFuel);
        const isAvailable = Boolean(fuelItem?.isAvailable);
        const priceStr = fuelItem?.isAvailable
          ? `${fuelItem.price.toFixed(2)} ₽`
          : 'Нет данных';

        const safeName = escapeHtml(station.name || station.brand);
        const safeAddress = escapeHtml(station.address);
        const safeFuelName = escapeHtml(fuelName);
        const safePriceStr = escapeHtml(priceStr);

        const isSelected = station.id === selectedStationId;
        const brandIconHtml = getBrandIconSvg(station.brand, isAvailable);

        const html = `
          <div class="${styles.tbankPin} ${isSelected ? styles.tbankPinActive : ''}">
            ${brandIconHtml}
            <div class="${styles.pinContent}">
              <span class="${styles.pinTitle}">${safeName}</span>
              <div class="${styles.pinPriceRow}">
                <span class="${styles.pinFuelBadge}">${safeFuelName}</span>
                <span class="${styles.pinSeparator}">·</span>
                <span class="${isAvailable ? styles.pinPrice : styles.pinUnavailable}">${safePriceStr}</span>
              </div>
            </div>
          </div>
        `;

        const icon = L.divIcon({
          className: 'tbank-pin-wrapper',
          html,
          iconSize: [180, 48],
          iconAnchor: [24, 24],
        });

        const marker = L.marker(station.coordinates, { icon });

        if (station.address) {
          marker.bindTooltip(`<b>${safeName}</b><br/>${safeAddress}`, {
            direction: 'top',
            offset: [0, -18],
          });
        }

        marker.on('click', () => {
          setSelectedStation(station.id);
        });

        markersToCluster.push(marker);
      });

      // Добавление пачки меток в кластерный слой
      if (typeof markersLayer.addLayers === 'function') {
        markersLayer.addLayers(markersToCluster);
      } else {
        markersToCluster.forEach((m) => markersLayer.addLayer(m));
      }
    },
    [selectedFuel, selectedStationId, setSelectedStation]
  );

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const leafletModule = await import('leaflet');
      const L = leafletModule.default;

      if (!isMounted || !mapContainerRef.current) return;

      // Привязка глобального L в браузере для работы плагина кластеризации
      if (typeof window !== 'undefined') {
        (window as any).L = L;
        await import('leaflet.markercluster');
      }

      const center = getCityCoordinates();

      const map = L.map(mapContainerRef.current, {
        center,
        zoom: 12,
        zoomControl: false,
        attributionControl: false,
      });

      L.control.zoom({ position: 'topright' }).addTo(map);

      // Кнопка возврата к центру города
      const RecenterControl = L.Control.extend({
        options: { position: 'topright' },
        onAdd: function () {
          const container = L.DomUtil.create(
            'div',
            `leaflet-bar ${styles.recenterBar}`
          );
          const link = L.DomUtil.create('a', styles.recenterLink, container);
          link.href = '#';
          link.title = 'Вернуться к центру города';
          link.innerHTML = `
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="3 11 22 2 13 21 11 13 3 11" />
            </svg>
          `;

          L.DomEvent.disableClickPropagation(container);
          L.DomEvent.on(link, 'click', (e) => {
            L.DomEvent.preventDefault(e);
            const currentCenter = getCityCoordinates();
            map.flyTo(currentCenter, 12, { duration: 0.8 });
          });

          return container;
        },
      });

      new RecenterControl().addTo(map);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        subdomains: ['a', 'b', 'c'],
        maxZoom: 19,
      }).addTo(map);

      // Инициализация группы кластеров
      let clusterGroup: any;
      if (typeof (L as any).markerClusterGroup === 'function') {
        clusterGroup = (L as any).markerClusterGroup({
          showCoverageOnHover: false,
          zoomToBoundsOnClick: true,
          spiderfyOnMaxZoom: true,
          maxClusterRadius: 65,
          disableClusteringAtZoom: 15, // На детальном зуме (15+) кластеры распадаются на карточки
          spiderLegPolylineOptions: {
            weight: 1.5,
            color: '#f43f5e',
            opacity: 0.6,
          },
          iconCreateFunction: (cluster: any) => {
            const count = cluster.getChildCount();
            return L.divIcon({
              html: `
                <div class="${styles.clusterBadge}">
                  <span class="${styles.clusterCount}">${count}</span>
                  <span class="${styles.clusterSub}">АЗС</span>
                </div>
              `,
              className: styles.clusterWrapper,
              iconSize: [48, 48],
              iconAnchor: [24, 24],
            });
          },
        });
      } else {
        clusterGroup = L.layerGroup();
      }

      clusterGroup.addTo(map);
      markersLayerRef.current = clusterGroup;
      mapInstanceRef.current = map;

      drawMarkers(L, clusterGroup, stations);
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

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const center = getCityCoordinates();
    mapInstanceRef.current.flyTo(center, 12, { duration: 0.9 });
  }, [selectedCity, selectedRegionId, getCityCoordinates]);

  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current || !markersLayerRef.current) return;

    import('leaflet').then((leafletModule) => {
      const L = leafletModule.default;
      drawMarkers(L, markersLayerRef.current, stations);
    });
  }, [mapReady, stations, selectedFuel, selectedBrand, selectedStationId, drawMarkers]);

  return (
    <div className={styles.mapWrapper}>
      <div ref={mapContainerRef} className={styles.mapContainer} />
    </div>
  );
};

export default CityStationsMap;