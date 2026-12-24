// @vitest-environment jsdom

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// jsdom no tiene WebGL: evitamos que el custom element intente crear un renderer.
vi.mock('@google/model-viewer', () => ({}));

import { installModelViewerMock } from '../../test/modelViewerMock';
import { ModelViewer } from './ModelViewer';

installModelViewerMock();

describe('ModelViewer', () => {
  it('renderiza el modelo con controles, rotación y texto alternativo', () => {
    const { container } = render(
      <ModelViewer src="/models/fisica.glb" preview="/models/preview/fisica.webp" label="Modelo 3D del átomo" />,
    );
    const viewer = container.querySelector('model-viewer');
    expect(viewer).toBeTruthy();
    expect(viewer!.getAttribute('src')).toBe('/models/fisica.glb');
    expect(viewer!.getAttribute('alt')).toBe('Modelo 3D del átomo');
    expect(viewer!.hasAttribute('camera-controls')).toBe(true);
    expect(viewer!.hasAttribute('auto-rotate')).toBe(true);
    expect(viewer!.getAttribute('shadow-intensity')).toBe('0.4');
    expect(screen.getByText(/Arrastrá para girar/)).toBeTruthy();
  });

  it('renderiza hotspots 3D y lista accesible sincronizada', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ModelViewer
        src="/models/fisica.glb"
        preview="/models/preview/fisica.webp"
        label="Modelo 3D del átomo"
        activeHotspotId="nucleo"
        onSelectHotspot={onSelect}
        hotspots={[
          {
            id: 'nucleo',
            label: 'Núcleo',
            summary: 'Concentra casi toda la masa.',
            position: '0m 0.1m 0.2m',
            normal: '0 1 0',
          },
        ]}
      />,
    );
    const pin = container.querySelector('button[slot="hotspot-nucleo"]');
    expect(pin).toBeTruthy();
    expect(pin!.getAttribute('data-position')).toBe('0m 0.1m 0.2m');
    expect(screen.getByText(/Concentra casi toda la masa/)).toBeTruthy();
  });
});
