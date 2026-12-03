"use client";

import { Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, MathUtils, SRGBColorSpace, TextureLoader, Vector3 } from "three";

const spacing = 5.5;
const cameraSetup = { position: [-1.3, 2.6, 9.3] as [number, number, number], fov: 39, near: .1, far: 50 };

function Screen({ image }: { image: string }) {
  const texture = useLoader(TextureLoader, image);
  useEffect(() => {
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
  }, [texture]);
  const ratio = (texture.image?.width || 16) / (texture.image?.height || 9);
  const width = Math.min(3.95, 2.27 * ratio);
  return <mesh position={[0, 0, .12]}>
    <planeGeometry args={[width, width / ratio]} />
    <meshBasicMaterial map={texture} toneMapped={false} />
  </mesh>;
}

function Gallery({ images, selected, onUnavailable }: {
  images: string[];
  selected: number;
  onUnavailable: () => void;
}) {
  const { camera, gl, invalidate, setDpr } = useThree();
  const look = useRef(new Vector3());
  const position = useRef(new Vector3());
  const travel = useRef<{ path: CatmullRomCurve3; look: Vector3; elapsed: number; duration: number } | null>(null);
  const target = useMemo(() => new Vector3(selected * spacing, 1.9, 0), [selected]);
  const destination = useMemo(() => new Vector3(selected * spacing + .46, 2.25, 5.8), [selected]);
  const slow = useRef(0);
  const lowered = useRef(false);
  const start = useRef(0);
  useEffect(() => {
    start.current = performance.now();
    slow.current = 0;
    const from = camera.position.clone();
    const distance = Math.abs(destination.x - from.x);
    const midpoint = from.clone().lerp(destination, .52);
    midpoint.z += Math.min(1.65, distance * .24);
    travel.current = {
      path: new CatmullRomCurve3([from, midpoint, destination]),
      look: look.current.clone(),
      elapsed: 0,
      duration: MathUtils.clamp(.92 + distance * .05, .92, 1.6),
    };
    invalidate();
  }, [camera, destination, invalidate]);
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onUnavailable);
    return () => canvas.removeEventListener("webglcontextlost", onUnavailable);
  }, [gl, onUnavailable]);

  useFrame((_, delta) => {
    const step = travel.current;
    if (!step) return;
    if (performance.now() - start.current > 230) {
      slow.current = delta > .046 ? slow.current + 1 : Math.max(0, slow.current - 1);
      if (slow.current >= 10) {
        if (lowered.current) {
          onUnavailable();
          return;
        }
        lowered.current = true;
        slow.current = 0;
        setDpr(.72);
      }
    }
    step.elapsed += Math.min(delta, .06);
    const progress = Math.min(step.elapsed / step.duration, 1);
    const eased = MathUtils.smoothstep(progress, 0, 1);
    camera.position.copy(step.path.getPoint(eased, position.current));
    look.current.lerpVectors(step.look, target, eased);
    camera.lookAt(look.current);
    if (progress < 1) invalidate();
    else travel.current = null;
  });

  return <>
    <color attach="background" args={["#130e0c"]} />
    <fog attach="fog" args={["#130e0c", 10, 25]} />
    <ambientLight intensity={1.55} color="#fde2bc" />
    <directionalLight position={[0, 7, 5]} color="#ffd296" intensity={2.6} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(images.length - 1) * spacing / 2, -.02, 2]}>
      <planeGeometry args={[images.length * spacing + 4, 12]} />
      <meshStandardMaterial color="#211711" roughness={.78} />
    </mesh>
    {images.map((image, index) => (
      <group position={[index * spacing, 1.9, 0]} key={index}>
        <mesh position={[0, .18, -.22]}>
          <boxGeometry args={[spacing - .13, 4.2, .22]} />
          <meshStandardMaterial color={index % 2 ? "#36261d" : "#241811"} roughness={.85} />
        </mesh>
        <mesh position={[0, 0, -.03]}>
          <boxGeometry args={[4.3, 2.6, .22]} />
          <meshStandardMaterial color="#ac793f" metalness={.48} roughness={.38} />
        </mesh>
        <mesh position={[0, 0, .085]}>
          <planeGeometry args={[4.05, 2.38]} />
          <meshBasicMaterial color="#08090a" />
        </mesh>
        <Suspense fallback={null}><Screen image={image} /></Suspense>
        <mesh position={[0, 1.62, .12]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[.16, .15, 16]} />
          <meshStandardMaterial color="#9e713d" metalness={.45} roughness={.45} />
        </mesh>
      </group>
    ))}
  </>;
}

export default function ProjectMuseumScene({ images, selected, onUnavailable, fallback }: {
  images: string[];
  selected: number;
  onUnavailable: () => void;
  fallback: ReactNode;
}) {
  return <Canvas
    frameloop="demand"
    dpr={[1, MathUtils.clamp(window.devicePixelRatio, 1, 1.35)]}
    camera={cameraSetup}
    gl={{ antialias: false, powerPreference: "low-power" }}
    fallback={fallback}
    onCreated={({ gl }) => { if (gl.getContext().isContextLost()) onUnavailable(); }}
  >
    <Gallery images={images} selected={selected} onUnavailable={onUnavailable} />
  </Canvas>;
}
