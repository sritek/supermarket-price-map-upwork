'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Supermarket, SupermarketGeoJSON, TooltipData } from '@/lib/types';
import { priceToColor, getPriceRange, normalizePrice } from '@/lib/colors';
import Tooltip from './Tooltip';

interface MapProps {
  supermarkets: Supermarket[];
  accessToken: string;
}

// Ghent center coordinates
const GHENT_CENTER: [number, number] = [3.7174, 51.0543];
const GHENT_ZOOM = 12.5;

export default function Map({ supermarkets, accessToken }: MapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [tooltipData, setTooltipData] = useState<TooltipData | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Convert supermarkets to GeoJSON with colors
  const getGeoJSON = (): SupermarketGeoJSON => {
    const prices = supermarkets.map((s) => s.price);
    const { min, max } = getPriceRange(prices);

    return {
      type: 'FeatureCollection',
      features: supermarkets.map((s) => ({
        type: 'Feature',
        properties: {
          id: s.id,
          name: s.name,
          price: s.price,
          updatedAt: s.updatedAt,
          color: priceToColor(normalizePrice(s.price, min, max)),
        },
        geometry: {
          type: 'Point',
          coordinates: [s.longitude, s.latitude],
        },
      })),
    };
  };

  // Track map interaction for analytics
  const trackInteraction = () => {
    if (typeof window !== 'undefined' && window.plausible) {
      window.plausible('map_interaction');
    }
  };

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    mapboxgl.accessToken = accessToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: GHENT_CENTER,
      zoom: GHENT_ZOOM,
      interactive: false, // Disable all interactions
      attributionControl: false,
      logoPosition: 'bottom-left',
    });

    map.current.on('load', () => {
      if (!map.current) return;

      const geojson = getGeoJSON();

      // Add source
      map.current.addSource('supermarkets', {
        type: 'geojson',
        data: geojson,
      });

      // Add circle layer for supermarkets
      map.current.addLayer({
        id: 'supermarket-circles',
        type: 'circle',
        source: 'supermarkets',
        paint: {
          'circle-radius': 12,
          'circle-color': ['get', 'color'],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
          'circle-opacity': 0.9,
        },
      });

      setIsLoaded(true);
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  // Handle mouse/touch events for tooltip
  useEffect(() => {
    if (!map.current || !isLoaded || !mapContainer.current) return;

    const container = mapContainer.current;
    let hasTrackedInteraction = false;

    const handleMouseMove = (e: MouseEvent) => {
      if (!map.current) return;

      const rect = container.getBoundingClientRect();
      const point: [number, number] = [e.clientX - rect.left, e.clientY - rect.top];

      const features = map.current.queryRenderedFeatures(point, {
        layers: ['supermarket-circles'],
      });

      if (features.length > 0) {
        const feature = features[0];
        const props = feature.properties;
        
        if (props) {
          setTooltipData({
            name: props.name,
            price: props.price,
            updatedAt: props.updatedAt,
            x: point[0],
            y: point[1],
          });
          container.style.cursor = 'pointer';
          
          if (!hasTrackedInteraction) {
            trackInteraction();
            hasTrackedInteraction = true;
          }
        }
      } else {
        setTooltipData(null);
        container.style.cursor = 'default';
      }
    };

    const handleMouseLeave = () => {
      setTooltipData(null);
      container.style.cursor = 'default';
    };

    const handleClick = (e: MouseEvent) => {
      if (!map.current) return;

      const rect = container.getBoundingClientRect();
      const point: [number, number] = [e.clientX - rect.left, e.clientY - rect.top];

      const features = map.current.queryRenderedFeatures(point, {
        layers: ['supermarket-circles'],
      });

      if (features.length > 0) {
        const feature = features[0];
        const props = feature.properties;
        
        if (props) {
          setTooltipData({
            name: props.name,
            price: props.price,
            updatedAt: props.updatedAt,
            x: point[0],
            y: point[1],
          });
          
          if (!hasTrackedInteraction) {
            trackInteraction();
            hasTrackedInteraction = true;
          }
        }
      } else {
        setTooltipData(null);
      }
    };

    // Desktop events
    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseleave', handleMouseLeave);
    
    // Mobile events (click for tap)
    container.addEventListener('click', handleClick);

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseleave', handleMouseLeave);
      container.removeEventListener('click', handleClick);
    };
  }, [isLoaded]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
      <Tooltip data={tooltipData} containerRef={mapContainer} />
      
      {/* Loading overlay */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-stone-100 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-stone-300 border-t-stone-600 rounded-full spinner" />
            <span className="text-sm text-stone-500">Loading map...</span>
          </div>
        </div>
      )}
    </div>
  );
}
