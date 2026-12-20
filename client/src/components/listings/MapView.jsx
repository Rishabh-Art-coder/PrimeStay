import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { formatCurrency, FALLBACK_IMAGE } from '../../utils/format';
import { escapeHtml, getSafeUrl } from '../../utils/sanitize';

export default function MapView({ listings = [], height = 'calc(100vh - 150px)' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [22.5, 79.0],
      zoom: 5,
      minZoom: 2,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 18,
    }).addTo(map);

    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = markersRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const bounds = [];

    listings.forEach((listing) => {
      const lat = listing.location?.lat;
      const lng = listing.location?.lng;
      if (typeof lat !== 'number' || typeof lng !== 'number') return;

      const icon = L.divIcon({
        className: 'primestay-map-marker',
        html: `<div class="primestay-price-pin">${escapeHtml(formatCurrency(listing.pricePerNight))}</div>`,
        iconSize: [70, 28],
        iconAnchor: [35, 14],
      });

      const safeId = encodeURIComponent(String(listing._id || ''));
      const safeTitle = escapeHtml(listing.title || 'PrimeStay residence');
      const safeCity = escapeHtml(listing.location?.city || '');
      const safeCountry = escapeHtml(listing.location?.country || '');
      const safeImg = escapeHtml(getSafeUrl(listing.images?.[0], FALLBACK_IMAGE));
      const rating = escapeHtml(listing.rating > 0 ? listing.rating.toFixed(2) : 'New');
      const safePrice = escapeHtml(formatCurrency(listing.pricePerNight));

      const popupHtml = `
        <a href="/listings/${safeId}" style="display:block;text-decoration:none;color:#1E1D1A;background:#FCFAF6;font-family:'Plus Jakarta Sans',sans-serif;">
          <img src="${safeImg}" alt="${safeTitle}" style="width:100%;height:150px;object-fit:cover;display:block;" loading="lazy" referrerpolicy="no-referrer" />
          <div style="padding:12px 14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px;">
              <span style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:#C86D43;">${safeCity}, ${safeCountry}</span>
              <span style="font-size:12px;font-weight:700;color:#173A32;">★ ${rating}</span>
            </div>
            <div style="font-family:'Fraunces',serif;font-size:15px;font-weight:600;color:#173A32;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:6px;">${safeTitle}</div>
            <div style="font-size:13.5px;color:#173A32;"><strong>${safePrice}</strong> <span style="color:#6B665D;font-size:12px;">/ night</span></div>
          </div>
        </a>
      `;

      const marker = L.marker([lat, lng], { icon }).bindPopup(popupHtml, {
        maxWidth: 268,
        closeButton: true,
      });
      marker.addTo(group);
      bounds.push([lat, lng]);
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 10 });
    }
  }, [listings]);

  return (
    <div
      className="w-full rounded-[22px] overflow-hidden border border-[#E5DED2] shadow-md relative z-0 bg-[#EAE3D5]"
      style={{ height }}
    >
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
