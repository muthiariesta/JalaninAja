"use client";

import { useEffect } from "react";
import { Circle, CircleMarker, MapContainer, Marker, TileLayer, useMap, ZoomControl } from "react-leaflet";
import L from "leaflet";
import type { Report } from "@/lib/db";
import { NEARBY_KM, type Point } from "@/lib/geo";
import { REPORT_TYPES } from "@/lib/report-meta";
import { OSM_ATTRIBUTION, OSM_URL } from "@/components/map/tiles";

const icon = (type: Report["type"], active: boolean) => L.divIcon({
  className: "",
  html: `<div class="map-pin${active ? " is-active" : ""}" style="--pin:${REPORT_TYPES[type].color}"><span><img src="${REPORT_TYPES[type].art}" alt=""></span></div>`,
  iconSize: [48, 56],
  iconAnchor: [24, 56],
});

function View({ center, zoom }: { center: Point; zoom: number }) {
  const map = useMap();
  useEffect(() => { map.setView([center.lat, center.lon], zoom); }, [map, center.lat, center.lon, zoom]);
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

/** Laporan tanpa koordinat disebar rapi di sekitar pusat kota. */
export function positionOf(report: Report, city: Point): Point {
  if (report.latitude !== null && report.longitude !== null) return { lat: report.latitude, lon: report.longitude };
  const ring = ((report.id % 12) + 1) * 0.00085;
  const angle = ((report.id * 137) % 360) * (Math.PI / 180);
  return { lat: city.lat + Math.sin(angle) * ring, lon: city.lon + Math.cos(angle) * ring };
}

export default function ReportMap({ center, city, zoom, reports, selectedId, onSelect, userLocation }: { center: Point; city: Point; zoom: number; reports: Report[]; selectedId: number | null; onSelect: (report: Report) => void; userLocation: Point | null }) {
  return (
    <MapContainer center={[center.lat, center.lon]} zoom={zoom} minZoom={10} zoomControl={false} className="size-full">
      <TileLayer attribution={OSM_ATTRIBUTION} url={OSM_URL} />
      <ZoomControl position="bottomright" />
      <View center={center} zoom={zoom} />
      {userLocation ? (
        <>
          <Circle center={[userLocation.lat, userLocation.lon]} radius={NEARBY_KM * 1000} pathOptions={{ color: "#2463eb", weight: 1.5, fillOpacity: 0.06 }} />
          <CircleMarker center={[userLocation.lat, userLocation.lon]} radius={9} pathOptions={{ color: "#fff", weight: 3, fillColor: "#2463eb", fillOpacity: 1 }} />
        </>
      ) : null}
      {reports.map((report) => {
        const { lat, lon } = positionOf(report, city);
        const active = report.id === selectedId;
        return <Marker key={report.id} position={[lat, lon]} icon={icon(report.type, active)} zIndexOffset={active ? 1000 : 0} title={`${REPORT_TYPES[report.type].label}, ${report.location}`} eventHandlers={{ click: () => onSelect(report) }} />;
      })}
    </MapContainer>
  );
}
