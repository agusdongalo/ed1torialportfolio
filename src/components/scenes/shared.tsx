import { useMemo } from "react";
import * as THREE from "three";

export const ORANGE = new THREE.Color("#FF7629");

/** Soft additive particle field */
export function Particles({
  count,
  spread,
  center = [0, 0, 0],
  size = 0.06,
  opacity = 0.8,
  hollow = 0,
}: {
  count: number;
  spread: [number, number, number];
  center?: [number, number, number];
  size?: number;
  opacity?: number;
  /** keep the central radius empty (x/y) so the camera path stays clear */
  hollow?: number;
}) {
  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const white = new THREE.Color("#ffffff");
    for (let i = 0; i < count; i++) {
      let x = 0,
        y = 0;
      do {
        x = (Math.random() - 0.5) * spread[0];
        y = (Math.random() - 0.5) * spread[1];
      } while (Math.hypot(x, y) < hollow);
      pos[i * 3] = x + center[0];
      pos[i * 3 + 1] = y + center[1];
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2] + center[2];
      const c = Math.random() > 0.78 ? white : ORANGE;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);
  return (
    <points geometry={geo}>
      <pointsMaterial
        size={size}
        sizeAttenuation
        vertexColors
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Thin rectangular wire outline */
export function RectLine({
  w,
  h,
  opacity = 0.6,
  color = "#FF7629",
}: {
  w: number;
  h: number;
  opacity?: number;
  color?: string;
}) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setFromPoints([
      new THREE.Vector3(-w / 2, -h / 2, 0),
      new THREE.Vector3(w / 2, -h / 2, 0),
      new THREE.Vector3(w / 2, h / 2, 0),
      new THREE.Vector3(-w / 2, h / 2, 0),
    ]);
    return g;
  }, [w, h]);
  return (
    <lineLoop geometry={geo}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </lineLoop>
  );
}

/** Wireframe box (hard edges only) */
export function WireBox({
  size,
  opacity = 0.7,
  color = "#FF7629",
}: {
  size: [number, number, number];
  opacity?: number;
  color?: string;
}) {
  const geo = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(size[0], size[1], size[2])),
    [size]
  );
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </lineSegments>
  );
}
