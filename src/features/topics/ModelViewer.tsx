import '@google/model-viewer';
import { useEffect, useRef, useState } from 'react';
import type { TopicHotspot } from '../../lib/topics';

interface ModelViewerProps {
  src: string;
  label: string;
  preview: string;
  hotspots?: TopicHotspot[];
  activeHotspotId?: string | null;
  onSelectHotspot?: (hotspot: TopicHotspot) => void;
}

/** Visor 3D interactivo con hotspots y vista previa de respaldo si WebGL falla. */
export function ModelViewer({
  src,
  label,
  preview,
  hotspots = [],
  activeHotspotId = null,
  onSelectHotspot,
}: ModelViewerProps) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    container.innerHTML = '';
    const el = document.createElement('model-viewer') as HTMLElement & {
      src: string;
      alt: string;
    };
    el.src = src;
    el.alt = label;
    el.setAttribute('src', src);
    el.setAttribute('alt', label);
    el.setAttribute('camera-controls', '');
    el.setAttribute('auto-rotate', '');
    el.setAttribute('rotation-per-second', '18deg');
    el.setAttribute('shadow-intensity', '0.4');
    el.setAttribute('exposure', '1.1');
    el.setAttribute('min-camera-orbit', 'auto 60deg 40%');
    el.setAttribute('max-camera-orbit', 'auto 120deg 160%');
    el.setAttribute('interaction-prompt', 'none');
    el.style.width = '100%';
    el.style.height = '260px';
    el.style.display = failed ? 'none' : 'block';
    el.style.borderRadius = '14px';
    el.style.background = 'transparent';

    hotspots.forEach((spot, index) => {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className =
        spot.id === activeHotspotId
          ? 'topicHotspotPin isActive'
          : 'topicHotspotPin';
      pin.setAttribute('slot', `hotspot-${spot.id}`);
      pin.setAttribute('data-position', spot.position);
      pin.setAttribute('data-normal', spot.normal);
      pin.setAttribute('aria-label', `Punto ${index + 1}: ${spot.label}`);
      pin.setAttribute('aria-pressed', String(spot.id === activeHotspotId));
      pin.textContent = String(index + 1);
      pin.addEventListener('click', () => onSelectHotspot?.(spot));
      el.appendChild(pin);
    });

    el.addEventListener('error', () => setFailed(true));
    container.appendChild(el);
    return () => {
      container.innerHTML = '';
    };
  }, [src, label, failed, hotspots, activeHotspotId, onSelectHotspot]);

  const activeSpot =
    hotspots.find((spot) => spot.id === activeHotspotId) ?? null;

  return (
    <div className="topicModel">
      <div className="topicModelStage" style={{ backgroundImage: `url(${preview})` }}>
        <div ref={host} className="topicModelHost" />
        {failed ? (
          <p className="topicModelFallback">Vista previa 3D · girala con un navegador compatible</p>
        ) : null}
      </div>
      <p className="topicModelHint">Arrastrá para girar · rueda para acercar</p>

      {hotspots.length > 0 ? (
        <div className="topicHotspots" role="group" aria-label="Puntos clave del modelo">
          <div className="topicHotspotList">
            {hotspots.map((spot, index) => (
              <button
                key={spot.id}
                type="button"
                className={
                  spot.id === activeHotspotId
                    ? 'topicHotspotChip isActive'
                    : 'topicHotspotChip'
                }
                aria-pressed={spot.id === activeHotspotId}
                onClick={() => onSelectHotspot?.(spot)}
              >
                <span aria-hidden="true">{index + 1}</span>
                {spot.label}
              </button>
            ))}
          </div>
          {activeSpot ? (
            <p className="topicHotspotSummary" role="status">
              <strong>{activeSpot.label}:</strong> {activeSpot.summary}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
