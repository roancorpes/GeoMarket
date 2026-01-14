import React, { useEffect, useRef } from 'react';
import { BusinessLocation } from '../types';
import { MapPin, ExternalLink } from 'lucide-react';

interface MapViewProps {
  locations: BusinessLocation[];
}

const MapView: React.FC<MapViewProps> = ({ locations }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map if not already done
    if (!mapRef.current) {
      // Default to center of Brazil or first location
      const initialLat = locations.length > 0 && locations[0].latitude ? locations[0].latitude : -15.7801;
      const initialLng = locations.length > 0 && locations[0].longitude ? locations[0].longitude : -47.9292;
      
      // @ts-ignore - L is global from script tag
      mapRef.current = L.map(mapContainerRef.current).setView([initialLat, initialLng], 13);

      // @ts-ignore
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapRef.current);
    }

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add markers for locations
    const bounds: any[] = [];
    
    locations.forEach((loc) => {
      if (loc.latitude && loc.longitude) {
        // @ts-ignore
        const marker = L.marker([loc.latitude, loc.longitude]).addTo(mapRef.current);
        
        const popupContent = `
          <div class="p-2 font-sans">
            <h4 class="font-bold text-gray-900 mb-1">${loc.title}</h4>
            <p class="text-xs text-gray-500 mb-2">${loc.address || 'Endereço no link'}</p>
            <a href="${loc.uri}" target="_blank" class="text-xs font-semibold text-indigo-600 flex items-center gap-1 hover:underline">
              Ver no Google Maps
            </a>
          </div>
        `;
        
        marker.bindPopup(popupContent);
        markersRef.current.push(marker);
        bounds.push([loc.latitude, loc.longitude]);
      }
    });

    // Fit bounds if we have markers
    if (bounds.length > 0 && mapRef.current) {
      mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    }

    return () => {
      // Cleanup happens if component unmounts
    };
  }, [locations]);

  if (locations.length === 0) {
    return (
      <div className="h-[500px] flex flex-col items-center justify-center bg-gray-50 border border-dashed border-gray-300 rounded-xl">
        <MapPin className="w-12 h-12 text-gray-300 mb-2" />
        <p className="text-gray-500">Nenhum dado de geolocalização disponível.</p>
      </div>
    );
  }

  // Check if any location actually has coordinates
  const hasCoords = locations.some(l => l.latitude && l.longitude);

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="relative h-[500px] shadow-lg border border-gray-200 rounded-xl overflow-hidden bg-white">
        {!hasCoords && (
          <div className="absolute inset-0 z-[100] bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="w-12 h-12 text-amber-500 mb-2" />
            <p className="text-gray-800 font-semibold">Coordenadas em processamento</p>
            <p className="text-sm text-gray-500 max-w-xs mt-1">
              Os resultados foram encontrados, mas a IA ainda está estimando as posições exatas no mapa.
            </p>
          </div>
        )}
        <div ref={mapContainerRef} className="w-full h-full" />
      </div>
      <div className="flex items-center gap-2 text-xs text-gray-400 px-1">
        <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
        <span>Pins baseados em dados de grounding do Google Maps</span>
      </div>
    </div>
  );
};

// Add AlertCircle icon for the error state since it's used
import { AlertCircle } from 'lucide-react';

export default MapView;