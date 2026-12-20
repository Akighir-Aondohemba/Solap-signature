import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../data/site.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Map of every listed property (OpenStreetMap tiles via Leaflet, loaded on demand).
 * `format` turns a naira amount into the visitor's chosen currency.
 */
export default function PropertyMap({ properties, format }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')])
      .then(([mod]) => {
        if (cancelled || !el.current) return;
        const L = mod.default || mod;
        map.current = L.map(el.current, { scrollWheelZoom: false }).setView([9.06, 7.48], 6);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map.current);
        layer.current = L.layerGroup().addTo(map.current);
        map.current._L = L;
        setReady(true);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready || !map.current) return;
    const L = map.current._L;
    layer.current.clearLayers();
    const pts = properties.filter((p) => p.latitude != null && p.longitude != null);
    const icon = L.divIcon({
      className: '',
      html: '<span style="display:block;width:22px;height:22px;border-radius:50% 50% 50% 0;background:#005200;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);transform:rotate(-45deg)"></span>',
      iconSize: [22, 22],
      iconAnchor: [11, 22],
      popupAnchor: [0, -20],
    });
    pts.forEach((p) => {
      L.marker([p.latitude, p.longitude], { icon, title: p.title })
        .bindPopup(
          `<a href="${esc(assetUrl(`/properties/${p.slug}`))}" style="font-weight:600;color:#0E1A14">${esc(p.title)}</a>` +
            `<br><span style="color:#555">${esc(p.area)}, ${esc(p.city)}</span>` +
            `<br><strong>${esc(format(p.price_ngn, { compact: true }))}</strong> · ${esc(p.title_document)}`
        )
        .addTo(layer.current);
    });
    if (pts.length) map.current.fitBounds(L.latLngBounds(pts.map((p) => [p.latitude, p.longitude])), { padding: [40, 40], maxZoom: 13 });
  }, [ready, properties, format]);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-cream-dark shadow-card">
      <div ref={el} className="h-[520px] w-full" role="region" aria-label="Map of properties" />
      {!ready ? (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-ink/60">{failed ? 'The map could not load. Please use the list view.' : 'Loading map…'}</p>
      ) : null}
    </div>
  );
}
