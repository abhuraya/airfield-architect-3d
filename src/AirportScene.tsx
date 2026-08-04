import { MapControls } from "@react-three/drei";
import { Canvas, ThreeEvent, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { AirportObject, Tool, WorldPoint } from "./game";

type SceneProps = {
  objects: AirportObject[];
  previewObject: AirportObject | null;
  activeTool: Tool;
  speed: number;
  onGroundDown: (point: WorldPoint) => void;
  onGroundMove: (point: WorldPoint) => void;
  onGroundUp: (point: WorldPoint) => void;
};

const ignorePointer: THREE.Mesh["raycast"] = () => undefined;

function Runway({ object }: { object: AirportObject }) {
  const markingCount = Math.max(5, Math.floor(object.length / 2.3));
  const markings = useMemo(() => Array.from({ length: markingCount }, (_, index) => index), [markingCount]);

  return (
    <group position={[object.x, 0.08, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length, 0.14, object.width]} />
        <meshStandardMaterial color="#343a3c" roughness={0.93} />
      </mesh>
      <mesh position={[0, 0.085, object.width * 0.42]} raycast={ignorePointer}>
        <boxGeometry args={[object.length - 0.7, 0.025, 0.055]} />
        <meshStandardMaterial color="#f2f0df" />
      </mesh>
      <mesh position={[0, 0.085, -object.width * 0.42]} raycast={ignorePointer}>
        <boxGeometry args={[object.length - 0.7, 0.025, 0.055]} />
        <meshStandardMaterial color="#f2f0df" />
      </mesh>
      {markings.map((index) => {
        const x = -object.length / 2 + 1.4 + (index / Math.max(1, markingCount - 1)) * (object.length - 2.8);
        return (
          <mesh key={index} position={[x, 0.095, 0]} raycast={ignorePointer}>
            <boxGeometry args={[0.62, 0.03, 0.1]} />
            <meshStandardMaterial color="#f7f4dd" />
          </mesh>
        );
      })}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (object.length / 2 - 1), 0.1, 0]}>
          {[-0.9, -0.45, 0, 0.45, 0.9].map((z) => (
            <mesh key={z} position={[0, 0, z]} raycast={ignorePointer}>
              <boxGeometry args={[0.55, 0.03, 0.13]} />
              <meshStandardMaterial color="#f7f4dd" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Taxiway({ object }: { object: AirportObject }) {
  return (
    <group position={[object.x, 0.065, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length, 0.11, object.width]} />
        <meshStandardMaterial color="#4b5152" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.07, 0]} raycast={ignorePointer}>
        <boxGeometry args={[object.length - 0.15, 0.025, 0.055]} />
        <meshStandardMaterial color="#e7b943" emissive="#66521e" emissiveIntensity={0.22} />
      </mesh>
    </group>
  );
}

function Terminal({ object }: { object: AirportObject }) {
  const windows = useMemo(() => Array.from({ length: 8 }, (_, index) => index), []);
  return (
    <group position={[object.x, 0, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length, 1.02, object.width]} />
        <meshStandardMaterial color="#d8d7c9" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.09, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length * 0.82, 0.16, object.width * 0.84]} />
        <meshStandardMaterial color="#9aa4a0" />
      </mesh>
      {windows.map((index) => {
        const x = -object.length / 2 + 0.75 + index * ((object.length - 1.5) / 7);
        return (
          <mesh key={index} position={[x, 0.61, -object.width / 2 - 0.011]} raycast={ignorePointer}>
            <boxGeometry args={[0.55, 0.42, 0.025]} />
            <meshStandardMaterial color="#346276" emissive="#163847" emissiveIntensity={0.5} />
          </mesh>
        );
      })}
      <mesh position={[-object.length * 0.31, 1.2, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[1.65, 0.42, 1.5]} />
        <meshStandardMaterial color="#bd5f3e" />
      </mesh>
    </group>
  );
}

function Gate({ object }: { object: AirportObject }) {
  return (
    <group position={[object.x, 0.02, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={ignorePointer}>
        <circleGeometry args={[1.55, 40]} />
        <meshStandardMaterial color="#6d7474" roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={ignorePointer}>
        <ringGeometry args={[0.96, 1.02, 40, 1, 0.28, 2.58]} />
        <meshBasicMaterial color="#e5c254" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.43, 1.05]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[0.42, 0.38, 1.4]} />
        <meshStandardMaterial color="#adb5b1" />
      </mesh>
    </group>
  );
}

function Hangar({ object }: { object: AirportObject }) {
  return (
    <group position={[object.x, 0, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length, 2.1, object.width]} />
        <meshStandardMaterial color="#7e8a85" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.05, -object.width / 2 - 0.02]} raycast={ignorePointer}>
        <boxGeometry args={[object.length * 0.8, 1.55, 0.04]} />
        <meshStandardMaterial color="#28393b" />
      </mesh>
      <mesh position={[0, 2.18, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length * 1.04, 0.18, object.width * 1.04]} />
        <meshStandardMaterial color="#596761" />
      </mesh>
    </group>
  );
}

function Tower({ object }: { object: AirportObject }) {
  return (
    <group position={[object.x, 0, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh position={[0, 1.55, 0]} castShadow raycast={ignorePointer}>
        <cylinderGeometry args={[0.42, 0.68, 3.1, 10]} />
        <meshStandardMaterial color="#c7c7ba" />
      </mesh>
      <mesh position={[0, 3.15, 0]} castShadow raycast={ignorePointer}>
        <cylinderGeometry args={[1.05, 0.78, 0.78, 8]} />
        <meshStandardMaterial color="#305468" emissive="#183342" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 3.62, 0]} castShadow raycast={ignorePointer}>
        <cylinderGeometry args={[1.15, 1.15, 0.16, 8]} />
        <meshStandardMaterial color="#b95739" />
      </mesh>
    </group>
  );
}

function AirportObjectMesh({ object, preview = false }: { object: AirportObject; preview?: boolean }) {
  if (preview) {
    const height = object.type === "tower" ? 3.6 : object.type === "terminal" || object.type === "hangar" ? 1.2 : 0.16;
    return (
      <mesh
        position={[object.x, height / 2 + 0.04, object.z]}
        rotation={[0, object.rotation, 0]}
        raycast={ignorePointer}
      >
        <boxGeometry args={[object.length, height, object.width]} />
        <meshStandardMaterial color="#f4c65d" emissive="#7a5b12" emissiveIntensity={0.35} transparent opacity={0.58} />
      </mesh>
    );
  }

  if (object.type === "runway") return <Runway object={object} />;
  if (object.type === "taxiway") return <Taxiway object={object} />;
  if (object.type === "terminal") return <Terminal object={object} />;
  if (object.type === "gate") return <Gate object={object} />;
  if (object.type === "hangar") return <Hangar object={object} />;
  return <Tower object={object} />;
}

const aircraftRoutes: Array<Array<[number, number]>> = [
  [[-19, -6], [19, -6], [15, 0], [6, 0], [2.5, 3.9], [-4, 0]],
  [[18, -7.2], [-18, -7.2], [-13, 0], [-6, 0], [-6.5, 3.9], [6, 0]],
];

function Aircraft({ routeIndex, speed }: { routeIndex: number; speed: number }) {
  const group = useRef<THREE.Group>(null);
  const progress = useRef(routeIndex * 2.35);
  const route = aircraftRoutes[routeIndex % aircraftRoutes.length];

  useFrame((_, delta) => {
    if (!group.current || speed === 0) return;
    progress.current = (progress.current + delta * 0.3 * speed) % route.length;
    const segment = Math.floor(progress.current);
    const amount = progress.current - segment;
    const current = route[segment];
    const next = route[(segment + 1) % route.length];
    group.current.position.set(
      THREE.MathUtils.lerp(current[0], next[0], amount),
      0.46,
      THREE.MathUtils.lerp(current[1], next[1], amount),
    );
    group.current.rotation.y = -Math.atan2(next[1] - current[1], next[0] - current[0]);
  });

  return (
    <group ref={group} scale={0.72}>
      <mesh castShadow raycast={ignorePointer} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.25, 0.34, 2.8, 12]} />
        <meshStandardMaterial color={routeIndex === 0 ? "#f3f0dd" : "#e8ebea"} />
      </mesh>
      <mesh position={[1.55, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow raycast={ignorePointer}>
        <coneGeometry args={[0.25, 0.7, 12]} />
        <meshStandardMaterial color="#f3f0dd" />
      </mesh>
      <mesh castShadow raycast={ignorePointer}>
        <boxGeometry args={[0.72, 0.08, 3.15]} />
        <meshStandardMaterial color="#d85f3d" />
      </mesh>
      <mesh position={[-1.05, 0.34, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[0.38, 0.72, 0.08]} />
        <meshStandardMaterial color="#365b66" />
      </mesh>
    </group>
  );
}

function ServiceVehicle({ speed }: { speed: number }) {
  const group = useRef<THREE.Group>(null);
  const progress = useRef(0);
  useFrame((_, delta) => {
    if (!group.current || speed === 0) return;
    progress.current = (progress.current + delta * 0.22 * speed) % 1;
    const angle = progress.current * Math.PI * 2;
    group.current.position.set(-2 + Math.cos(angle) * 7, 0.25, 6.8 + Math.sin(angle) * 2.4);
    group.current.rotation.y = -angle;
  });
  return (
    <group ref={group} scale={0.7}>
      <mesh castShadow raycast={ignorePointer}>
        <boxGeometry args={[1.25, 0.42, 0.72]} />
        <meshStandardMaterial color="#f1b845" />
      </mesh>
      <mesh position={[0.28, 0.38, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[0.48, 0.32, 0.62]} />
        <meshStandardMaterial color="#e9efeb" />
      </mesh>
    </group>
  );
}

function AirportGround({ onDown, onMove, onUp }: {
  onDown: (point: WorldPoint) => void;
  onMove: (point: WorldPoint) => void;
  onUp: (point: WorldPoint) => void;
}) {
  const pointFromEvent = (event: ThreeEvent<PointerEvent>): WorldPoint => ({ x: event.point.x, z: event.point.z });
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
      onPointerDown={(event) => {
        event.stopPropagation();
        onDown(pointFromEvent(event));
      }}
      onPointerMove={(event) => {
        event.stopPropagation();
        onMove(pointFromEvent(event));
      }}
      onPointerUp={(event) => {
        event.stopPropagation();
        onUp(pointFromEvent(event));
      }}
    >
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#6e8d67" roughness={1} />
    </mesh>
  );
}

function AirportWorld(props: SceneProps) {
  const controlsEnabled = props.activeTool === "navigate";
  return (
    <>
      <color attach="background" args={["#91b6b9"]} />
      <fog attach="fog" args={["#91b6b9", 44, 92]} />
      <hemisphereLight args={["#d9f2f1", "#435236", 1.6]} />
      <directionalLight
        position={[18, 34, 12]}
        intensity={2.3}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
      />
      <AirportGround onDown={props.onGroundDown} onMove={props.onGroundMove} onUp={props.onGroundUp} />

      <mesh position={[0, 0.035, 10.9]} receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[32, 0.055, 1.1]} />
        <meshStandardMaterial color="#59625f" />
      </mesh>
      <mesh position={[-17, 0.04, 6]} rotation={[0, Math.PI / 2, 0]} receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[11, 0.06, 1.1]} />
        <meshStandardMaterial color="#59625f" />
      </mesh>

      {props.objects.map((object) => <AirportObjectMesh key={object.id} object={object} />)}
      {props.previewObject && <AirportObjectMesh object={props.previewObject} preview />}

      <Aircraft routeIndex={0} speed={props.speed} />
      <Aircraft routeIndex={1} speed={props.speed} />
      <ServiceVehicle speed={props.speed} />

      <MapControls
        enabled={controlsEnabled}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        screenSpacePanning={false}
        minDistance={18}
        maxDistance={62}
        minPolarAngle={0.62}
        maxPolarAngle={1.28}
        maxAzimuthAngle={Math.PI}
        minAzimuthAngle={-Math.PI}
        target={[0, 0, 0]}
      />
    </>
  );
}

export default function AirportScene(props: SceneProps) {
  return (
    <Canvas
      className="airport-canvas"
      camera={{ position: [27, 28, 35], fov: 43, near: 0.1, far: 150 }}
      shadows
      dpr={[1, 1.7]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <AirportWorld {...props} />
    </Canvas>
  );
}
