"use client";

import React, { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

interface VanLiveMapProps {
  latitude: number;
  longitude: number;
  label?: string;
  isSharing?: boolean;
}

export default function VanLiveMap({
  latitude,
  longitude,
  label = "QuickPoint Van",
  isSharing = false,
}: VanLiveMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: [latitude, longitude],
        zoom: 16,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer("https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", {
        maxZoom: 20,
      }).addTo(map);

      const vanIcon = buildVanDivIcon(L, isSharing, label);
      const marker = L.marker([latitude, longitude], { icon: vanIcon }).addTo(map);

      mapRef.current = map;
      markerRef.current = marker;
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Smoothly move the Van marker when coordinates or sharing status update
  useEffect(() => {
    let cancelled = false;
    async function updateMarker() {
      if (!mapRef.current || !markerRef.current) return;
      const L = (await import("leaflet")).default;
      if (cancelled) return;

      markerRef.current.setLatLng([latitude, longitude]);
      markerRef.current.setIcon(buildVanDivIcon(L, isSharing, label));
      mapRef.current.panTo([latitude, longitude], { animate: true, duration: 0.8 });
    }
    updateMarker();
    return () => {
      cancelled = true;
    };
  }, [latitude, longitude, isSharing, label]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full z-0"
      style={{ minHeight: "192px" }}
    />
  );
}

function buildVanDivIcon(L: any, isSharing: boolean, label: string) {
  const bg = isSharing ? "#059669" : "#990000";
  const ring = isSharing ? "rgba(5, 150, 105, 0.32)" : "rgba(153, 0, 0, 0.25)";
  const safeLabel = String(label || "QuickPoint Van")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const html = `
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
      <div style="
        background:#ffffff;
        color:#111827;
        font-size:10px;
        font-weight:700;
        padding:2px 7px;
        border-radius:999px;
        border:1px solid ${bg};
        box-shadow:0 2px 6px rgba(0,0,0,0.18);
        white-space:nowrap;
        margin-bottom:4px;
      ">
        ${safeLabel}
      </div>
      <div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;">
        <span style="
          position:absolute;
          inset:0;
          border-radius:9999px;
          background:${ring};
          animation:qpVanPulse 1.6s ease-out infinite;
        "></span>
        <div style="
          position:relative;
          width:36px;
          height:36px;
          border-radius:9999px;
          background:${bg};
          border:2.5px solid #ffffff;
          box-shadow:0 4px 10px rgba(0,0,0,0.28);
          display:flex;
          align-items:center;
          justify-content:center;
        ">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/>
            <path d="M15 18H9"/>
            <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/>
            <circle cx="17" cy="18" r="2"/>
            <circle cx="7" cy="18" r="2"/>
          </svg>
        </div>
      </div>
      <style>
        @keyframes qpVanPulse {
          0% { transform: scale(0.85); opacity: 0.9; }
          70% { transform: scale(1.45); opacity: 0; }
          100% { transform: scale(1.45); opacity: 0; }
        }
      </style>
    </div>
  `;

  return L.divIcon({
    className: "qp-van-marker",
    html,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}
