import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePointer } from "../../lib/motion";
import { Particles, RectLine, WireBox } from "./shared";

/** Interactive architectural wireframe tunnel for the hero. Additive orange lines
 *  on a transparent canvas, so the giant typography stays fully readable. */
export default function HeroScene({ mobile }: { mobile: boolean }) {
  const pointer = usePointer();
  const rig = useRef<THREE.Group>(null);
  const ico = useRef<THREE.Group>(null);
  const ico2 = useRef<THREE.Group>(null);

  const frames = useMemo(
    () => Array.from({ length: mobile ? 8 : 14 }, (_, i) => ({ z: -i * 3.6, r: i * 0.07, o: 0.5 - i * 0.025 })),
    [mobile]
  );
  const pillars = useMemo(
    () =>
      Array.from({ length: mobile ? 6 : 12 }, (_, i) => ({
        x: (i % 2 ? 1 : -1) * (7.5 + ((i * 17) % 4)),
        y: -1.5 + ((i * 29) % 5) - 2,
        z: -3 - i * 3.4,
        h: 5 + ((i * 13) % 6),
      })),
    [mobile]
  );
  const icoGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.5, 1)), []);

  useFrame(({ camera, clock }, dt) => {
    const t = clock.elapsedTime;
    const k = 1 - Math.pow(0.001, dt);
    camera.position.x += (pointer.current.x * 0.9 - camera.position.x) * k * 0.6;
    camera.position.y += (pointer.current.y * 0.5 - camera.position.y) * k * 0.6;
    camera.lookAt(0, 0, -12);
    if (rig.current) rig.current.rotation.z = Math.sin(t * 0.15) * 0.04;
    if (ico.current) {
      ico.current.rotation.y = t * 0.18 + pointer.current.x * 0.6;
      ico.current.rotation.x = t * 0.09 - pointer.current.y * 0.4;
    }
    if (ico2.current) {
      ico2.current.rotation.y = -t * 0.25;
      ico2.current.rotation.z = t * 0.12;
    }
  });

  return (
    <>
      <fog attach="fog" args={["#000000", 6, 46]} />
      <group ref={rig}>
        {frames.map((f, i) => (
          <group key={i} position={[0, 0, f.z]} rotation={[0, 0, f.r]}>
            <RectLine w={11} h={6.2} opacity={Math.max(f.o, 0.08)} />
          </group>
        ))}
        {pillars.map((p, i) => (
          <group key={i} position={[p.x, p.y, p.z]}>
            <WireBox size={[0.6, p.h, 0.6]} opacity={0.35} />
          </group>
        ))}
        <gridHelper args={[90, 60, "#FF7629", "#FF7629"]} position={[0, -3.4, -30]}>
          <lineBasicMaterial color="#FF7629" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} />
        </gridHelper>
      </group>
      <group ref={ico} position={[6.6, 1.6, -5]}>
        <lineSegments geometry={icoGeo}>
          <lineBasicMaterial color="#FF7629" transparent opacity={0.9} blending={THREE.AdditiveBlending} />
        </lineSegments>
        <mesh>
          <icosahedronGeometry args={[1.45, 1]} />
          <meshBasicMaterial color="#FF7629" transparent opacity={0.06} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
      <group ref={ico2} position={[-5.6, -1.2, -6]} scale={0.7}>
        <lineSegments geometry={icoGeo}>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.35} blending={THREE.AdditiveBlending} />
        </lineSegments>
      </group>
      <Particles count={mobile ? 120 : 320} spread={[26, 14, 40]} center={[0, 0, -12]} size={0.05} />
    </>
  );
}
