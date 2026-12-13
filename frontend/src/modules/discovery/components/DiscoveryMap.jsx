import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Card from '../../../components/common/Card.jsx';
import colors from '../../../styles/colors.js';

const DEFAULT_CENTER = [11.0168, 76.9558]; // Coimbatore fallback center

function getMarkerColor(status) {
  if (status === 'available_now') return colors.success;
  if (status === 'busy') return colors.warning;
  if (status === 'temporarily_unavailable') return colors.danger;
  return colors.textSecondary;
}

function buildPinIcon(color, isCustomer = false) {
  const size = isCustomer ? 18 : 16;
  const ring = isCustomer ? `box-shadow:0 0 0 6px ${colors.primaryLight};` : 'box-shadow:0 2px 6px rgba(15,23,42,0.35);';
  return L.divIcon({
    className: 'nearmate-map-pin',
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid ${colors.surface};${ring}"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -10],
  });
}

function escapeHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildDirectionsUrl(provider, customerCoords) {
  const coords = provider?.coordinates;
  if (coords && customerCoords) {
    return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${customerCoords.lat}%2C${customerCoords.lng}%3B${coords.lat}%2C${coords.lng}`;
  }
  if (coords) {
    return `https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=16/${coords.lat}/${coords.lng}`;
  }
  const query = encodeURIComponent(
    `${provider?.address || ''}, ${provider?.city || ''} ${provider?.pinCode || ''}`.trim()
  );
  return `https://www.openstreetmap.org/search?query=${query}`;
}

function DiscoveryMap({
  providers = [],
  customerCoords = null,
  searchCenter = null,
  radiusKm = 'all',
  onSelectProvider,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const selectCallbackRef = useRef(onSelectProvider);

  useEffect(() => {
    selectCallbackRef.current = onSelectProvider;
  }, [onSelectProvider]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const boundsPoints = [];
    const activeCenter = customerCoords || searchCenter;

    if (activeCenter) {
      const centerLatLng = [activeCenter.lat, activeCenter.lng];
      boundsPoints.push(centerLatLng);

      L.marker(centerLatLng, {
        icon: buildPinIcon(colors.primary, true),
      })
        .bindPopup(
          `<strong>${customerCoords ? 'Your Current Location' : 'Search Area Center'}</strong>`
        )
        .addTo(group);

      const parsedRadius = Number(radiusKm);
      if (!Number.isNaN(parsedRadius) && parsedRadius > 0) {
        L.circle(centerLatLng, {
          radius: parsedRadius * 1000,
          color: colors.primary,
          fillColor: colors.primary,
          fillOpacity: 0.08,
          weight: 1.5,
        }).addTo(group);
      }
    }

    providers.forEach((provider) => {
      if (!provider.coordinates) return;
      const latLng = [provider.coordinates.lat, provider.coordinates.lng];
      boundsPoints.push(latLng);

      const markerColor = getMarkerColor(provider.availability?.status);
      const displayName = escapeHtml(
        provider.businessName || provider.ownerName || 'Service Provider'
      );
      const priceText =
        provider.startingPrice !== null && provider.startingPrice !== undefined
          ? `From ₹${provider.startingPrice}`
          : 'Contact for price';
      const distText =
        provider.distanceKm !== null && provider.distanceKm !== undefined
          ? `${provider.distanceKm} km away`
          : escapeHtml(provider.city || '');
      const directionsUrl = buildDirectionsUrl(provider, customerCoords);

      const popupEl = document.createElement('div');
      popupEl.className = 'text-xs space-y-1.5 min-w-[180px]';
      popupEl.innerHTML = `
        <div style="font-weight:700;color:${colors.textPrimary};font-size:13px;">${displayName}</div>
        <div style="color:${colors.textSecondary};">${escapeHtml(distText)} &bull; ${escapeHtml(priceText)}</div>
        <div style="display:flex;gap:8px;align-items:center;padding-top:4px;">
          <button type="button" data-action="view" style="background:${colors.primary};color:#fff;border:none;border-radius:6px;padding:4px 8px;cursor:pointer;font-weight:600;">Details</button>
          <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" style="color:${colors.primary};font-weight:600;text-decoration:underline;">Directions</a>
        </div>
      `;

      const viewBtn = popupEl.querySelector('[data-action="view"]');
      if (viewBtn) {
        viewBtn.addEventListener('click', () => {
          if (selectCallbackRef.current) {
            selectCallbackRef.current(provider);
          }
        });
      }

      L.marker(latLng, { icon: buildPinIcon(markerColor, false) })
        .bindPopup(popupEl)
        .addTo(group);
    });

    if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], 13);
    } else if (boundsPoints.length > 1) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [36, 36], maxZoom: 14 });
    } else {
      map.setView(DEFAULT_CENTER, 11);
    }
  }, [providers, customerCoords, searchCenter, radiusKm]);

  const pinnedCount = providers.filter((p) => Boolean(p.coordinates)).length;

  return (
    <Card
      title="Interactive Discovery Map"
      subtitle="OpenStreetMap view of nearby providers. Green = Available Now, Amber = Busy, Blue = Your Location."
      headerAction={
        <span className="text-xs font-medium text-text-secondary">
          {pinnedCount} of {providers.length} pinned on map
        </span>
      }
    >
      <div
        ref={containerRef}
        className="w-full h-72 sm:h-80 rounded-nm border border-border overflow-hidden bg-background z-0"
        aria-label="Interactive OpenStreetMap showing nearby service providers"
      />
      {providers.length > pinnedCount && (
        <p className="mt-2 text-xs text-text-secondary">
          Note: {providers.length - pinnedCount} provider(s) have not pinned GPS coordinates yet, so they appear in the list below with their city and address.
        </p>
      )}
    </Card>
  );
}

export default DiscoveryMap;
