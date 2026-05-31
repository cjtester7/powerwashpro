/**
 * @file MapPreview.tsx
 * @version 4.0
 * @description Renders a live, geocoded Google Maps preview of the customer's service address, featuring fallback simulated maps with setup instructions when no API key is provided.
 */

import React, { useEffect, useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap } from '@vis.gl/react-google-maps';
import { MapPin, Settings, HelpCircle, Check, Compass, Navigation, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface MapPreviewProps {
  address: string;
  serviceType?: string;
}

// Inner component to handle dynamic geocoding once map is ready
const MapContent: React.FC<{ address: string; serviceType?: string }> = ({ address, serviceType }) => {
  const map = useMap();
  const [position, setPosition] = useState<google.maps.LatLngLiteral | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geocodingError, setGeocodingError] = useState(false);

  useEffect(() => {
    if (!map || !address) return;

    setIsGeocoding(true);
    setGeocodingError(false);

    // Dynamic Client-side Geocoding
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address }, (results, status) => {
      setIsGeocoding(false);
      if (status === 'OK' && results?.[0]?.geometry?.location) {
        const loc = {
          lat: results[0].geometry.location.lat(),
          lng: results[0].geometry.location.lng()
        };
        setPosition(loc);
        map.setCenter(loc);
        map.setZoom(16);
      } else {
        console.warn('Geocoding was not successful for the following reason:', status);
        setGeocodingError(true);
        // Default to a scenic fallback location if geocode fails
        setPosition({ lat: 40.7128, lng: -74.0060 }); // NYC
      }
    });
  }, [map, address]);

  if (isGeocoding) {
    return (
      <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center text-slate-300 gap-2">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
        <span className="text-xs font-mono">Geocoding Address...</span>
      </div>
    );
  }

  return (
    <>
      {position && (
        <AdvancedMarker position={position} title={address}>
          <Pin 
            background={serviceType === 'Roof' ? '#ec4899' : serviceType === 'Driveway' ? '#3b82f6' : '#14b8a6'} 
            glyphColor="#fff"
            borderColor="#1e293b"
          />
        </AdvancedMarker>
      )}
    </>
  );
};

export const MapPreview: React.FC<MapPreviewProps> = ({ address, serviceType = 'House Wash' }) => {
  // Read public key
  const API_KEY =
    process.env.GOOGLE_MAPS_PLATFORM_KEY ||
    (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
    (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
    '';

  const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

  if (!hasValidKey) {
    // Elegant localized splash and simulated interactive map fallback
    return (
      <div className="relative w-full h-[180px] bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col items-center justify-center p-4">
        {/* Abstract futuristic vector map grid fallback */}
        <div className="absolute inset-0 opacity-20 pointer-events-none select-none bg-[linear-gradient(to_right,#334155_1px,transparent_1px),linear-gradient(to_bottom,#334155_1px,transparent_1px)] bg-[size:16px_16px]" />
        
        {/* Dynamic sweeping sonar laser pulse */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <motion.div 
            animate={{ 
              y: ['-100%', '200%']
            }}
            transition={{
              repeat: Infinity,
              duration: 4,
              ease: 'linear'
            }}
            className="w-full h-8 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent"
          />
        </div>

        {/* Pulsing Target Ring */}
        <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border border-cyan-500/40 animate-ping pointer-events-none" />
        <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center pointer-events-none">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
        </div>

        {/* Content Box Overlay */}
        <div className="relative z-10 w-full text-center space-y-1.5 max-w-xs">
          <div className="flex items-center justify-center gap-1.5 text-cyan-400 font-bold text-[11px] font-mono tracking-wider">
            <Compass className="w-3.5 h-3.5 animate-spin-slow" />
            <span>ADDRESS LOCALIZED</span>
          </div>
          <p className="text-[10px] text-slate-400 truncate px-2 font-mono font-medium max-w-full">
            {address || 'Pending Address Entry...'}
          </p>

          <div className="bg-slate-900/90 border border-slate-800/80 rounded-lg p-2 mt-2 space-y-1 text-[8px] text-left text-slate-400 leading-snug">
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
              <span>Map preview requires a Google Maps API Key in Secrets.</span>
            </div>
            <div className="text-[7.5px] text-emerald-400/90 flex items-start gap-1 font-mono pt-1">
              <span className="font-bold">SETUP:</span>
              <span>Settings (⚙️) → Secrets → GOOGLE_MAPS_PLATFORM_KEY</span>
            </div>
          </div>
        </div>

        {/* Dynamic floating navigation tag */}
        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-slate-900/85 border border-slate-800 rounded font-mono text-[8px] text-slate-500 flex items-center gap-1 max-w-[120px] truncate">
          <Navigation className="w-2.5 h-2.5 text-cyan-400" />
          <span>ROUTE PREVIEW</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[180px] bg-slate-950 border border-slate-800 rounded-xl overflow-hidden relative">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={{ lat: 39.8283, lng: -98.5795 }} // US center
          defaultZoom={4}
          mapId="DEMO_MAP_ID"
          gestureHandling="cooperative"
          disableDefaultUI={true}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <MapContent address={address} serviceType={serviceType} />
        </Map>
      </APIProvider>
    </div>
  );
};
