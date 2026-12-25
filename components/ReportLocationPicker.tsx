"use client";

import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { findCity } from "@/lib/weather";

function pickerIcon() {
  return L.divIcon({
    className: "jalaninaja-picker-marker",
    html: `<span style="display:block;width:24px;height:24px;border-radius:999px;background:#22c55e;border:3px solid white;box-shadow:0 8px 24px rgba(15,23,42,.55);"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function MapClickHandler({ onPick }: { onPick: (lat: number, lon: number) => void }) {
  useMapEvents({ click(event) { onPick(event.latlng.lat, event.latlng.lng); } });
  return null;
}

function SyncMapView({ position }: { position: [number, number] }) {
  const map = useMap();
  useEffect(() => { map.setView(position, map.getZoom(), { animate: true }); }, [map, position]);
  return null;
}

export default function ReportLocationPicker({
  city,
  latitude,
  longitude,
  onPick,
}: {
  city: string;
  latitude: number | null;
  longitude: number | null;
  onPick: (lat: number, lon: number) => void;
}) {
  const cityCoord = findCity(city);
  const position: [number, number] = [latitude ?? cityCoord?.lat ?? -6.9175, longitude ?? cityCoord?.lon ?? 107.6191];

  return (
    <div className="overflow-hidden rounded-2xl border border-cyan-400/20 bg-slate-950/50">
      <div className="h-44 w-full">
        <MapContainer center={position} zoom={13} scrollWheelZoom={false} className="h-full w-full">
          <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <SyncMapView position={position} />
          <MapClickHandler onPick={onPick} />
          <Marker
            position={position}
            icon={pickerIcon()}
            draggable
            eventHandlers={{ dragend(event) { const marker = event.target as L.Marker; const next = marker.getLatLng(); onPick(next.lat, next.lng); } }}
          />
        </MapContainer>
      </div>
      <p className="px-3 py-2 text-[11px] leading-relaxed text-cyan-100/65">Klik peta atau geser marker untuk memilih titik kejadian. Titik ini dipakai saat laporan manual belum punya koordinat GPS.</p>
    </div>
  );
}
