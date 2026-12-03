import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, easeInOut, easeOut, lerp } from "../../lib/gsap";
import { usePointer } from "../../lib/motion";
import type { ProgressRef } from "../CinematicSceneTransition";
import { Particles, WireBox } from "./shared";

const HALF = 3; // half-size of the outer cube at scale 1

/** An architectural cube that expands as the camera approaches, then swallows
 *  the camera. Inside, grid walls and particles form the next environment. */
export default function CubeScene({ p, mobile }: { p: ProgressRef; mobile: boolean }) {
  const pointer = usePointer();
  const cube = useRef<THREE.Group>(null);
  const mid = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const faceMat = useRef<THREE.MeshBasicMaterial>(null);
  const grids = useRef<THREE.Group>(null);

  useFrame(({ camera, clock }) => {
    const v = p.current.v;
    const t = clock.elapsedTime;
    const a = clamp(v / 0.55);
    const ea = easeInOut(a);
    const camZ = v < 0.55 ? lerp(18, 3.0, ea) : lerp(3.0, -7, easeOut(clamp((v - 0.55) / 0.45)));
    const s = lerp(0.7, 1.6, ea);
    camera.position.set(
      Math.sin(v * 7) * 0.25 + pointer.current.x * 0.35,
      Math.cos(v * 5) * 0.18 + pointer.current.y * 0.25,
      camZ
    );
    camera.rotation.set(0, 0, Math.sin(v * 4) * 0.025);

    if (cube.current) {
      cube.current.scale.setScalar(s);
      cube.current.rotation.y = (1 - ea) * 0.9 + t * 0.03;
      cube.current.rotation.x = (1 - ea) * 0.35;
      cube.current.rotation.z = Math.max(0, v - 0.55) * 0.9;
    }
    if (mid.current) {
      mid.current.rotation.y = t * 0.18 + v * 2.2;
      mid.current.rotation.x = t * 0.1;
    }
    if (core.current) {
      core.current.rotation.y = -t * 0.3 - v * 3;
      core.current.rotation.z = t * 0.2;
    }
    // energy flash as the camera crosses the face plane
    const dist = Math.abs(camZ - HALF * s);
    const flash = Math.exp(-Math.pow(dist / 0.9, 2));
    if (faceMat.current) faceMat.current.opacity = 0.05 + flash * 0.4;
    // interior grid appears only once the camera is inside
    const gridOp = clamp((v - 0.38) / 0.2) * 0.32;
    grids.current?.children.forEach((c) => {
      const m = (c as THREE.LineSegments).material as THREE.LineBasicMaterial;
      m.opacity = gridOp;
    });
  });

  return (
    <>
      <fog attach="fog" args={["#000000", 5, 42]} />
      <group ref={cube}>
        <WireBox size={[6, 6, 6]} opacity={0.95} />
        <mesh>
          <boxGeometry args={[6, 6, 6]} />
          <meshBasicMaterial
            ref={faceMat}
            color="#FF7629"
            transparent
            opacity={0.05}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <group ref={mid}>
          <WireBox size={[3.7, 3.7, 3.7]} opacity={0.7} />
        </group>
        <group ref={core}>
          <WireBox size={[1.7, 1.7, 1.7]} opacity={0.9} color="#ffffff" />
        </group>
      </group>
      <group ref={grids}>
        <gridHelper args={[90, 45, "#FF7629", "#FF7629"]} position={[0, -9, -20]}>
          <lineBasicMaterial color="#FF7629" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
        </gridHelper>
        <gridHelper args={[90, 45, "#FF7629", "#FF7629"]} position={[0, 9, -20]}>
          <lineBasicMaterial color="#FF7629" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
        </gridHelper>
        <gridHelper args={[90, 45, "#FF7629", "#FF7629"]} position={[-12, 0, -20]} rotation={[0, 0, Math.PI / 2]}>
          <lineBasicMaterial color="#FF7629" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
        </gridHelper>
        <gridHelper args={[90, 45, "#FF7629", "#FF7629"]} position={[12, 0, -20]} rotation={[0, 0, Math.PI / 2]}>
          <lineBasicMaterial color="#FF7629" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
        </gridHelper>
      </group>
      <Particles count={mobile ? 260 : 760} spread={[34, 20, 60]} center={[0, 0, -8]} size={0.07} />
    </>
  );
}
