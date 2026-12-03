import type { ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { hasWebGL } from "../lib/motion";

interface Props {
  active: boolean;
  fov?: number;
  position?: [number, number, number];
  far?: number;
  dpr?: [number, number];
  className?: string;
  children: ReactNode;
}

/** Transparent, full-bleed R3F canvas that only renders while its scene is on
 *  screen (frameloop is paused otherwise). Silently renders nothing without WebGL. */
export default function Stage3D({
  active,
  fov = 60,
  position = [0, 0, 10],
  far = 200,
  dpr = [1, 1.5],
  className = "",
  children,
}: Props) {
  if (!hasWebGL()) return null;
  return (
    <div className={`absolute inset-0 ${className}`} data-stage3d>
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={dpr}
        camera={{ fov, position, near: 0.1, far }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ position: "absolute", inset: 0 }}
      >
        {children}
      </Canvas>
    </div>
  );
}
