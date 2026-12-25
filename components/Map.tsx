"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from "react-leaflet";
import L from "leaflet";
import type { Report } from "@/lib/db";

const TYPE_COLOR: Record<Report["type"], string> = {
  macet: "#fb923c",
  banjir: "#38bdf8",
  tutup: "#fb7185",
  longsor: "#facc15",
  kecelakaan: "#34d399",
};

function createCustomIcon(color: string) {
  return L.divIcon({
    className: "jalaninaja-marker",
    html: `<span style="display:block;width:24px;height:24px;border-radius:999px;background:${color};border:3px solid white;box-shadow:0 10px 28px rgba(15,23,42,.45);position:relative;"><span style="position:absolute;inset:6px;border-radius:999px;background:rgba(15,23,42,.28);"></span></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}

interface MapProps {
  center: { lat: number; lon: number };
  zoom: number;
  reports: Report[];
  onSelectReport: (report: Report) => void;
  userLocation: { lat: number; lon: number } | null;
}

function ChangeView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
    window.setTimeout(() => map.invalidateSize(), 80);
  }, [center, zoom, map]);
  return null;
}

function ResizeWatcher() {
  const map = useMap();
  useEffect(() => {
    const resize = () => map.invalidateSize();
    resize();
    window.addEventListener("resize", resize);
    const timer = window.setTimeout(resize, 250);
    return () => {
      window.removeEventListener("resize", resize);
      window.clearTimeout(timer);
    };
  }, [map]);
  return null;
}

function formatReportDateTime(date: string) {
  return new Date(date).toLocaleString("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).replace(":", ".");
}

function fallbackPosition(report: Report, center: { lat: number; lon: number }) {
  const ring = ((report.id % 12) + 1) * 0.00085;
  const angle = ((report.id * 137) % 360) * Math.PI / 180;
  return {
    lat: center.lat + Math.sin(angle) * ring,
    lon: center.lon + Math.cos(angle) * ring,
  };
}

export default function Map({ center, zoom, reports, onSelectReport, userLocation }: MapProps) {
  return (
    <MapContainer
      center={[center.lat, center.lon]}
      zoom={zoom}
      minZoom={11}
      scrollWheelZoom
      zoomControl={false}
      className="h-full w-full"
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ZoomControl position="bottomright" />
      <ChangeView center={[center.lat, center.lon]} zoom={zoom} />
      <ResizeWatcher />

      {userLocation ? (
        <Marker
          position={[userLocation.lat, userLocation.lon]}
          icon={L.divIcon({
            className: "jalaninaja-user-marker",
            html: `<span style="display:block;width:18px;height:18px;border-radius:999px;background:#22d3ee;border:3px solid white;box-shadow:0 0 0 8px rgba(34,211,238,.22),0 8px 22px rgba(8,47,73,.45);"></span>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9],
          })}
        >
          <Popup>Lokasi kamu</Popup>
        </Marker>
      ) : null}

      {reports.filter((report) => report.status === "verified").map((report) => {
        const fallback = fallbackPosition(report, center);
        const lat = typeof report.latitude === "number" ? report.latitude : fallback.lat;
        const lon = typeof report.longitude === "number" ? report.longitude : fallback.lon;
        return (
          <Marker
            key={report.id}
            position={[lat, lon]}
            icon={createCustomIcon(TYPE_COLOR[report.type])}
            eventHandlers={{ click: () => onSelectReport(report) }}
          >
            <Popup>
              <div style={{ minWidth: 120 }}>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{report.location}</div>
                <div style={{ fontSize: 11, color: "#64748b" }}>{report.city} · terverifikasi</div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{formatReportDateTime(report.reported_at)}</div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
