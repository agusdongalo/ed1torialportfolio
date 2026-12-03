import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, lerp } from "../../lib/gsap";
import { usePointer } from "../../lib/motion";
import type { ProgressRef } from "../CinematicSceneTransition";
import { Particles, RectLine, WireBox } from "./shared";

export const WINDOW_Z = -44;
const WIN_W = 16;
const WIN_H = 9;
const CAM_START = 24;
const CAM_END = -47;
const TRAVEL_END = 0.7; // fraction of the sequence spent flying through geometry

const easeMid = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function Bars({
  w,
  h,
  t,
  d,
  mats,
  additive,
  opacity,
}: {
  w: number;
  h: number;
  t: number;
  d: number;
  mats: React.MutableRefObject<THREE.MeshBasicMaterial[]>;
  additive?: boolean;
  opacity: number;
}) {
  const dims: [number[], number[]][] = [
    [[0, h / 2 + t / 2, 0], [w + t * 2, t, d]],
    [[0, -h / 2 - t / 2, 0], [w + t * 2, t, d]],
    [[-w / 2 - t / 2, 0, 0], [t, h, d]],
    [[w / 2 + t / 2, 0, 0], [t, h, d]],
  ];
  return (
    <>
      {dims.map(([pos, size], i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <boxGeometry args={size as [number, number, number]} />
          <meshBasicMaterial
            ref={(m) => {
              if (m) {
                m.userData.base = opacity;
                if (!mats.current.includes(m)) mats.current.push(m);
              }
            }}
            color="#FF7629"
            toneMapped={false}
            transparent
            opacity={0}
            depthWrite={false}
            blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending}
          />
        </mesh>
      ))}
    </>
  );
}

/** One glowing architectural frame (solid emissive core + additive halo + outline). */
function Frame({ z, w, h, t, rot, spin }: { z: number; w: number; h: number; t: number; rot: number; spin: number }) {
  const g = useRef<THREE.Group>(null);
  const mats = useRef<THREE.MeshBasicMaterial[]>([]);
  useFrame(({ camera, clock }) => {
    const d = camera.position.z - z;
    const fadeIn = clamp((36 - d) / 12);
    mats.current.forEach((m) => (m.opacity = fadeIn * (m.userData.base as number)));
    if (g.current) g.current.rotation.z = rot + Math.sin(clock.elapsedTime * 0.3 + z) * spin;
  });
  return (
    <group ref={g} position={[0, 0, z]}>
      <Bars w={w} h={h} t={t} d={t * 0.7} mats={mats} opacity={0.95} />
      <Bars w={w - t * 0.5} h={h - t * 0.5} t={t * 2.4} d={t * 0.7} mats={mats} additive opacity={0.13} />
      <group position={[0, 0, -t]}>
        <RectLine w={w * 1.55} h={h * 1.55} opacity={0.35} />
      </group>
    </group>
  );
}

/**
 * Fly-through of a corridor of emissive orange frames. The last frame frames a DOM
 * image: its four inner corners are projected through the live camera every frame
 * to build a clip-path, so the "window" is anchored to real 3D geometry.
 */
export default function PortalScene({
  p,
  windowRef,
  mobile,
}: {
  p: ProgressRef;
  windowRef: RefObject<HTMLElement | null>;
  mobile: boolean;
}) {
  const pointer = usePointer();
  const boxes = useRef<THREE.Group>(null);
  const corners = useMemo(
    () => [
      new THREE.Vector3(-WIN_W / 2, WIN_H / 2, WINDOW_Z),
      new THREE.Vector3(WIN_W / 2, WIN_H / 2, WINDOW_Z),
      new THREE.Vector3(WIN_W / 2, -WIN_H / 2, WINDOW_Z),
      new THREE.Vector3(-WIN_W / 2, -WIN_H / 2, WINDOW_Z),
    ],
    []
  );
  const frames = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const w = 10 + i;
        return { z: -i * 6.5, w, h: (w * 9) / 16, t: 0.34 + i * 0.03, rot: Math.sin(i * 1.7) * 0.14 * (1 - i / 7) };
      }),
    []
  );
  const blocks = useMemo(
    () =>
      Array.from({ length: mobile ? 8 : 16 }, (_, i) => ({
        x: (i % 2 ? 1 : -1) * (10 + ((i * 37) % 6)),
        y: ((i * 53) % 13) - 6,
        z: -2 - i * 2.7,
        s: 1.2 + ((i * 19) % 5) * 0.5,
      })),
    [mobile]
  );

  useFrame(({ camera, size, clock }) => {
    const v = p.current.v;
    const t = clock.elapsedTime;
    const travel = easeMid(clamp(v / TRAVEL_END));
    const camZ = lerp(CAM_START, CAM_END, travel);
    camera.position.set(
      Math.sin(v * 9) * 0.4 * (1 - v) + pointer.current.x * 0.3,
      Math.cos(v * 7) * 0.25 * (1 - v) + pointer.current.y * 0.2,
      camZ
    );
    camera.rotation.set(0, 0, Math.sin(v * 6) * 0.03 * (1 - v));
    camera.updateMatrixWorld();

    boxes.current?.children.forEach((c, i) => {
      c.rotation.x = t * 0.1 * (i % 3 + 1);
      c.rotation.y = t * 0.14 * ((i + 1) % 3 + 1);
    });

    // Project the window frame's inner corners → clip-path polygon for the DOM image
    const el = windowRef.current;
    if (el) {
      const dist = camZ - WINDOW_Z;
      if (dist < 5) {
        el.style.clipPath = "none";
      } else {
        const pts = corners.map((c) => {
          const n = c.clone().project(camera);
          return `${((n.x + 1) / 2) * size.width}px ${((1 - n.y) / 2) * size.height}px`;
        });
        el.style.clipPath = `polygon(${pts.join(",")})`;
      }
    }
  });

  return (
    <>
      <fog attach="fog" args={["#000000", 10, 60]} />
      {frames.map((f, i) => (
        <Frame key={i} {...f} spin={0.02} />
      ))}
      {/* the portal window frame */}
      <Frame z={WINDOW_Z} w={WIN_W} h={WIN_H} t={0.7} rot={0} spin={0} />
      <group ref={boxes}>
        {blocks.map((b, i) => (
          <group key={i} position={[b.x, b.y, b.z]}>
            <WireBox size={[b.s, b.s, b.s]} opacity={0.5} />
          </group>
        ))}
      </group>
      <Particles count={mobile ? 220 : 650} spread={[34, 20, 80]} center={[0, 0, -20]} size={0.07} hollow={2.5} />
    </>
  );
}
