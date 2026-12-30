"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Provider } from "@/lib/api-types";
import {
  formatUpdateTime,
  initials,
  isLocationStale,
  MARKER_BASE,
  MARKER_CLASSES,
  PROVIDER_STATUS_LABELS,
} from "./provider-status";

const MARKER_SIZE = 36;

interface ProviderMarker {
  marker: L.Marker;
  badge: HTMLElement;
  popup: HTMLElement;
}

function createMarker(map: L.Map, provider: Provider): ProviderMarker {
  const badge = document.createElement("span");
  const popup = document.createElement("div");
  popup.className = "whitespace-pre";
  const marker = L.marker(provider.location, {
    icon: L.divIcon({
      html: badge,
      className: "",
      iconSize: [MARKER_SIZE, MARKER_SIZE],
      popupAnchor: [0, -MARKER_SIZE / 2],
    }),
  })
    .bindPopup(popup, { autoPan: false })
    .addTo(map);
  return { marker, badge, popup };
}

function updateMarker(
  { marker, badge, popup }: ProviderMarker,
  provider: Provider,
  isStale: boolean,
) {
  const { name, location, locationUpdatedAt } = provider;
  const status = PROVIDER_STATUS_LABELS[provider.status];
  const shortName = initials(name);

  marker.setLatLng(location);
  marker
    .getElement()
    ?.setAttribute(
      "aria-label",
      `${shortName}, ${name}, ${status}${isStale ? ", Stale location" : ""}`,
    );
  badge.className = `${MARKER_BASE} border-2 shadow-md ${MARKER_CLASSES[provider.status]} ${
    isStale ? "border-dashed border-amber-300 opacity-75" : "border-white"
  }`;
  badge.textContent = shortName;
  popup.textContent = `${name}\n${status}\nUpdated at ${formatUpdateTime(locationUpdatedAt)}${isStale ? "\nStale location" : ""}`;
}

export default function ProviderMap({
  providers,
  now,
}: {
  providers: Provider[];
  now: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef(new Map<string, ProviderMarker>());

  useEffect(() => {
    if (!containerRef.current) return;
    const markers = markersRef.current;
    const map = L.map(containerRef.current, { scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markers.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || providers.length === 0) return;
    const markers = markersRef.current;

    if (markers.size === 0) {
      map.fitBounds(L.latLngBounds(providers.map(({ location }) => location)), {
        padding: [40, 40],
      });
    }
    for (const provider of providers) {
      let entry = markers.get(provider.id);
      if (!entry) {
        entry = createMarker(map, provider);
        markers.set(provider.id, entry);
      }
      updateMarker(entry, provider, isLocationStale(provider, now));
    }
  }, [providers, now]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Map of provider locations"
      className="isolate h-80 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700 lg:h-[27rem] [&_.leaflet-tile-pane]:opacity-80 [&_.leaflet-tile-pane]:grayscale"
    />
  );
}
