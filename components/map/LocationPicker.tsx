"use client";

import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { findCity } from "@/lib/weather";
import { OSM_ATTRIBUTION, OSM_URL } from "@/components/map/tiles";

const ICON = L.divIcon({ className: "", html: '<div class="map-pin" style="--pin:#2463eb"><span><i style="width:14px;height:14px;border-radius:99px;background:#2463eb"></i></span></div>', iconSize: [48, 56], iconAnchor: [24, 56] });

function Follow({ position, onPick }: { position: [number, number]; onPick: (lat: number, lon: number) => void }) {
  const map = useMap();
  const [lat, lon] = position;
  useMapEvents({ click: (event) => onPick(event.latlng.lat, event.latlng.lng) });
  useEffect(() => { map.invalidateSize(); map.panTo([lat, lon]); }, [map, lat, lon]);
  return null;
}

export default function LocationPicker({ city, latitude, longitude, onPick }: { city: string; latitude: number | null; longitude: number | null; onPick: (lat: number, lon: number) => void }) {
  const fallback = findCity(city);
  const position: [number, number] = [latitude ?? fallback?.lat ?? -6.9175, longitude ?? fallback?.lon ?? 107.6191];
  return (
    <MapContainer center={position} zoom={14} scrollWheelZoom={false} className="h-56 w-full rounded-tile">
      <TileLayer attribution={OSM_ATTRIBUTION} url={OSM_URL} />
      <Follow position={position} onPick={onPick} />
      <Marker position={position} icon={ICON} draggable eventHandlers={{ dragend: (event) => { const next = (event.target as L.Marker).getLatLng(); onPick(next.lat, next.lng); } }} />
    </MapContainer>
  );
}
