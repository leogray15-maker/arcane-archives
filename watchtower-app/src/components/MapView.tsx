import { useEffect, useRef, useState, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import type { MapLayer, TimeRange, NewsItem, Chokepoint } from '../types';
import { CHOKEPOINTS } from '../data/demo';
import { fetchEarthquakes, type EarthquakeFeature } from '../lib/api';
import { TIME_RANGES } from '../data/layers';
import { Layers, Maximize2, Minimize2, Globe, Map as MapIcon, Plus, Minus, Crosshair } from 'lucide-react';

interface Props {
  layers: MapLayer[];
  onToggleLayer: (id: string) => void;
  timeRange: TimeRange;
  onTimeRangeChange: (r: TimeRange) => void;
  news: NewsItem[];
  onSelectCountry?: (code: string) => void;
}

const STYLE_DARK = {
  version: 8 as const,
  sources: {
    osm: {
      type: 'raster' as const,
      tiles: [
        'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
        'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
      ],
      tileSize: 256,
      attribution: '© OpenStreetMap © CARTO',
    },
  },
  layers: [
    {
      id: 'osm',
      type: 'raster' as const,
      source: 'osm',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

export function MapView({ layers, onToggleLayer, timeRange, onTimeRangeChange, news }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [is3D, setIs3D] = useState(false);
  const [showLayers, setShowLayers] = useState(true);
  const [earthquakes, setEarthquakes] = useState<EarthquakeFeature[]>([]);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: STYLE_DARK as any,
      center: [20, 25],
      zoom: 1.6,
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-right');
    mapRef.current = map;

    map.on('load', () => {
      // Chokepoints
      CHOKEPOINTS.forEach((cp) => {
        const el = document.createElement('div');
        el.style.cssText = `
          width: 12px; height: 12px; border-radius: 50%;
          background: ${cp.status === 'critical' ? '#EF4444' : cp.status === 'elevated' ? '#FBBF24' : '#34D399'};
          border: 2px solid rgba(255,255,255,0.3);
          box-shadow: 0 0 8px ${cp.status === 'critical' ? 'rgba(239,68,68,0.6)' : 'rgba(52,211,153,0.4)'};
          cursor: pointer;
        `;
        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([cp.lon, cp.lat])
          .setPopup(
            new maplibregl.Popup({ offset: 12 }).setHTML(`
              <strong>${cp.name}</strong><br/>
              Risk: ${cp.riskScore}/100 · ${cp.status}<br/>
              <span style="color:#9690A5;font-size:11px">${cp.notes}</span>
            `)
          )
          .addTo(map);
        markersRef.current.push(marker);
      });
    });

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Earthquakes layer
  useEffect(() => {
    const eqLayer = layers.find((l) => l.id === 'earthquakes');
    if (!eqLayer?.enabled) {
      setEarthquakes([]);
      return;
    }
    fetchEarthquakes().then(setEarthquakes);
  }, [layers]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    const sourceId = 'earthquakes';
    if (map.getSource(sourceId)) {
      (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: earthquakes.map((f) => ({
          type: 'Feature',
          properties: { ...f.properties },
          geometry: f.geometry,
        })),
      });
    } else if (earthquakes.length) {
      map.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: earthquakes.map((f) => ({
            type: 'Feature',
            properties: { ...f.properties },
            geometry: f.geometry,
          })),
        },
      });
      map.addLayer({
        id: 'eq-circles',
        type: 'circle',
        source: sourceId,
        paint: {
          'circle-radius': [
            'interpolate', ['linear'], ['get', 'mag'],
            2.5, 4, 5, 10, 7, 18,
          ],
          'circle-color': [
            'interpolate', ['linear'], ['get', 'mag'],
            2.5, '#FBBF24', 5, '#F97316', 6.5, '#EF4444',
          ],
          'circle-opacity': 0.75,
          'circle-stroke-width': 1,
          'circle-stroke-color': 'rgba(255,255,255,0.3)',
        },
      });
      map.on('click', 'eq-circles', (e) => {
        const f = e.features?.[0];
        if (!f) return;
        new maplibregl.Popup()
          .setLngLat(e.lngLat)
          .setHTML(`<strong>${f.properties?.title ?? 'Earthquake'}</strong><br/>Mag ${f.properties?.mag}`)
          .addTo(map);
      });
      map.on('mouseenter', 'eq-circles', () => { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', 'eq-circles', () => { map.getCanvas().style.cursor = ''; });
    }
  }, [earthquakes]);

  // News markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    // Clean previous news markers would go here in production with a dedicated layer
  }, [news]);

  const toggle3D = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    if (is3D) {
      map.easeTo({ pitch: 0, bearing: 0, duration: 800 });
    } else {
      map.easeTo({ pitch: 55, bearing: -20, duration: 800 });
    }
    setIs3D(!is3D);
  }, [is3D]);

  const zoom = (delta: number) => {
    mapRef.current?.zoomTo((mapRef.current.getZoom() ?? 1) + delta, { duration: 300 });
  };

  const enabledCount = layers.filter((l) => l.enabled).length;

  return (
    <div className="map-area">
      <div ref={containerRef} className="map-container" />

      <div className="map-overlay-top">
        {showLayers && (
          <div className="layers-panel">
            <div className="layers-title">
              <span>Layers</span>
              <span className="dim mono">{enabledCount}/{layers.length}</span>
            </div>
            {layers.map((layer) => (
              <label key={layer.id} className="layer-item">
                <input
                  type="checkbox"
                  checked={layer.enabled}
                  onChange={() => onToggleLayer(layer.id)}
                />
                <span style={{ color: layer.enabled ? layer.color : undefined }}>
                  {layer.label}
                </span>
              </label>
            ))}
            <div style={{ marginTop: 10, fontSize: 10, color: 'var(--text-dim)' }}>
              Earthquakes: live USGS feed when enabled.
              Other layers require backend ingestion.
            </div>
          </div>
        )}

        <div className="time-filters">
          {TIME_RANGES.map((t) => (
            <button
              key={t.id}
              className={`time-btn ${timeRange === t.id ? 'active' : ''}`}
              onClick={() => onTimeRangeChange(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="map-controls" style={{ bottom: 60 }}>
        <button className="map-ctrl-btn" onClick={() => setShowLayers((v) => !v)} title="Layers">
          <Layers size={14} />
        </button>
        <button className={`map-ctrl-btn ${is3D ? 'active' : ''}`} onClick={toggle3D} title="3D / Globe pitch">
          {is3D ? <MapIcon size={14} /> : <Globe size={14} />}
        </button>
        <button className="map-ctrl-btn" onClick={() => zoom(1)} title="Zoom in">
          <Plus size={14} />
        </button>
        <button className="map-ctrl-btn" onClick={() => zoom(-1)} title="Zoom out">
          <Minus size={14} />
        </button>
        <button
          className="map-ctrl-btn"
          onClick={() => mapRef.current?.flyTo({ center: [20, 25], zoom: 1.6, pitch: 0, bearing: 0 })}
          title="Reset view"
        >
          <Crosshair size={14} />
        </button>
      </div>
    </div>
  );
}
