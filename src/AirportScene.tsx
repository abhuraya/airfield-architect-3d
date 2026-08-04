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
  const edgeLights = useMemo(() => Array.from({ length: Math.max(7, Math.floor(object.length / 2)), (_, index) => index), [object.length]);

  return (
    <group position={[object.x, 0.08, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length + 0.35, 0.12, object.width + 0.35]} />
        <meshStandardMaterial color="#252a2d" roughness={0.98} />
      </mesh>
      <mesh position={[0, 0.075, 0]} receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length, 0.07, object.width]} />
        <meshStandardMaterial color="#343a3d" roughness={0.9} metalness={0.04} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, 0.13, side * object.width * 0.42]} raycast={ignorePointer}>
          <boxGeometry args={[object.length - 0.7, 0.018, 0.055]} />
          <meshStandardMaterial color="#f4f1df" roughness={0.72} />
        </mesh>
      ))}
      {markings.map((index) => {
        const x = -object.length / 2 + 1.4 + (index / Math.max(1, markingCount - 1)) * (object.length - 2.8);
        return (
          <mesh key={index} position={[x, 0.14, 0]} raycast={ignorePointer}>
            <boxGeometry args={[0.62, 0.018, 0.1]} />
            <meshStandardMaterial color="#f8f5df" roughness={0.68} />
          </mesh>
        );
      })}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (object.length / 2 - 1), 0.145, 0]}>
          {[-0.9, -0.45, 0, 0.45, 0.9].map((z) => (
            <mesh key={z} position={[0, 0, z]} raycast={ignorePointer}>
              <boxGeometry args={[0.55, 0.02, 0.13]} />
              <meshStandardMaterial color="#fffce8" />
            </mesh>
          ))}
        </group>
      ))}
      {edgeLights.map((index) => {
        const x = -object.length / 2 + 0.8 + (index / Math.max(1, edgeLights.length - 1)) * (object.length - 1.6);
        return [-1, 1].map((side) => (
          <mesh key={`${index}-${side}`} position={[x, 0.18, side * (object.width / 2 + 0.12)]} raycast={ignorePointer}>
            <sphereGeometry args={[0.035, 7, 7]} />
            <meshStandardMaterial color="#bce5ff" emissive="#6bc5ff" emissiveIntensity={1.8} />
          </mesh>
        ));
      })}
    </group>
  );
}

function Taxiway({ object }: { object: AirportObject }) {
  return (
    <group position={[object.x, 0.065, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length + 0.2, 0.09, object.width + 0.2]} />
        <meshStandardMaterial color="#343a3b" roughness={0.96} />
      </mesh>
      <mesh position={[0, 0.065, 0]} raycast={ignorePointer}>
        <boxGeometry args={[object.length - 0.15, 0.018, 0.055]} />
        <meshStandardMaterial color="#efbd39" emissive="#684d12" emissiveIntensity={0.2} />
      </mesh>
    </group>
  );
}

function Terminal({ object }: { object: AirportObject }) {
  const windows = useMemo(() => Array.from({ length: 10 }, (_, index) => index), []);
  return (
    <group position={[object.x, 0, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length * 1.08, 0.22, object.width * 1.08]} />
        <meshStandardMaterial color="#aaaea8" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.68, 0]} castShadow receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length, 1.12, object.width]} />
        <meshStandardMaterial color="#deddd2" roughness={0.68} />
      </mesh>
      <mesh position={[0, 1.28, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length * 0.9, 0.14, object.width * 0.9]} />
        <meshStandardMaterial color="#929d99" roughness={0.62} metalness={0.08} />
      </mesh>
      {windows.map((index) => {
        const x = -object.length / 2 + 0.58 + index * ((object.length - 1.16) / 9);
        return [-1, 1].map((side) => (
          <mesh key={`${index}-${side}`} position={[x, 0.72, side * (object.width / 2 + 0.012)]} raycast={ignorePointer}>
            <boxGeometry args={[0.42, 0.5, 0.025]} />
            <meshStandardMaterial color="#3a7185" emissive="#183e4c" emissiveIntensity={0.72} roughness={0.28} metalness={0.1} />
          </mesh>
        ));
      })}
      <mesh position={[-object.length * 0.31, 1.42, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[1.7, 0.38, 1.52]} />
        <meshStandardMaterial color="#b7593b" roughness={0.72} />
      </mesh>
      <mesh position={[object.length * 0.3, 1.48, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[1.15, 0.28, 1.1]} />
        <meshStandardMaterial color="#d6d8d1" roughness={0.65} />
      </mesh>
    </group>
  );
}

function Gate({ object }: { object: AirportObject }) {
  return (
    <group position={[object.x, 0.02, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={ignorePointer}>
        <circleGeometry args={[1.62, 48]} />
        <meshStandardMaterial color="#686f70" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={ignorePointer}>
        <ringGeometry args={[0.96, 1.03, 48, 1, 0.28, 2.58]} />
        <meshBasicMaterial color="#f0c445" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.56, 1.15]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[0.46, 0.42, 1.55]} />
        <meshStandardMaterial color="#b9c0bd" roughness={0.55} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.7, 0.42]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[0.28, 0.22, 0.5]} />
        <meshStandardMaterial color="#426778" emissive="#1e3d49" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}

function Hangar({ object }: { object: AirportObject }) {
  return (
    <group position={[object.x, 0, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length, 2.1, object.width]} />
        <meshStandardMaterial color="#87928d" roughness={0.8} metalness={0.08} />
      </mesh>
      <mesh position={[0, 1.05, -object.width / 2 - 0.02]} raycast={ignorePointer}>
        <boxGeometry args={[object.length * 0.82, 1.58, 0.04]} />
        <meshStandardMaterial color="#263a3e" roughness={0.48} />
      </mesh>
      {[-0.28, 0, 0.28].map((offset) => (
        <mesh key={offset} position={[offset * object.length, 2.18, 0]} castShadow raycast={ignorePointer}>
          <boxGeometry args={[0.08, 0.16, object.width * 1.03]} />
          <meshStandardMaterial color="#596660" />
        </mesh>
      ))}
      <mesh position={[0, 2.18, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[object.length * 1.04, 0.16, object.width * 1.04]} />
        <meshStandardMaterial color="#65716c" roughness={0.72} />
      </mesh>
    </group>
  );
}

function Tower({ object }: { object: AirportObject }) {
  return (
    <group position={[object.x, 0, object.z]} rotation={[0, object.rotation, 0]}>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow raycast={ignorePointer}>
        <cylinderGeometry args={[0.82, 0.92, 0.22, 12]} />
        <meshStandardMaterial color="#8c938e" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow raycast={ignorePointer}>
        <cylinderGeometry args={[0.42, 0.7, 3.05, 12]} />
        <meshStandardMaterial color="#cfcec2" roughness={0.7} />
      </mesh>
      <mesh position={[0, 3.2, 0]} castShadow raycast={ignorePointer}>
        <cylinderGeometry args={[1.08, 0.76, 0.8, 10]} />
        <meshStandardMaterial color="#315b6d" emissive="#183846" emissiveIntensity={0.48} roughness={0.34} />
      </mesh>
      <mesh position={[0, 3.68, 0]} castShadow raycast={ignorePointer}>
        <cylinderGeometry args={[1.18, 1.18, 0.16, 10]} />
        <meshStandardMaterial color="#b7583a" roughness={0.72} />
      </mesh>
      <mesh position={[0, 4.05, 0]} raycast={ignorePointer}>
        <cylinderGeometry args={[0.025, 0.025, 0.7, 6]} />
        <meshStandardMaterial color="#4f5655" />
      </mesh>
    </group>
  );
}

function AirportObjectMesh({ object, preview = false }: { object: AirportObject; preview?: boolean }) {
  if (preview) {
    const height = object.type === "tower" ? 3.6 : object.type === "terminal" || object.type === "hangar" ? 1.2 : 0.16;
    return (
      <mesh position={[object.x, height / 2 + 0.04, object.z]} rotation={[0, object.rotation, 0]} raycast={ignorePointer}>
        <boxGeometry args={[object.length, height, object.width]} />
        <meshStandardMaterial color="#ffd66e" emissive="#8d6818" emissiveIntensity={0.4} transparent opacity={0.55} />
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
  const accent = routeIndex === 0 ? "#d9573f" : "#2f7085";

  useFrame((_, delta) => {
    if (!group.current || speed === 0) return;
    progress.current = (progress.current + delta * 0.3 * speed) % route.length;
    const segment = Math.floor(progress.current);
    const amount = progress.current - segment;
    const current = route[segment];
    const next = route[(segment + 1) % route.length];
    group.current.position.set(THREE.MathUtils.lerp(current[0], next[0], amount), 0.5, THREE.MathUtils.lerp(current[1], next[1], amount));
    group.current.rotation.y = -Math.atan2(next[1] - current[1], next[0] - current[0]);
  });

  return (
    <group ref={group} scale={0.72}>
      <mesh castShadow raycast={ignorePointer} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.29, 2.35, 8, 12]} />
        <meshStandardMaterial color="#f3f1e6" roughness={0.42} metalness={0.08} />
      </mesh>
      <mesh position={[1.45, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow raycast={ignorePointer}>
        <coneGeometry args={[0.28, 0.62, 16]} />
        <meshStandardMaterial color="#f3f1e6" roughness={0.4} />
      </mesh>
      <mesh castShadow raycast={ignorePointer}>
        <boxGeometry args={[0.72, 0.07, 3.3]} />
        <meshStandardMaterial color={accent} roughness={0.5} />
      </mesh>
      <mesh position={[-1.12, 0.3, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[0.5, 0.72, 0.09]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      <mesh position={[-1.05, 0.03, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[0.48, 0.05, 1.15]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      {[-0.55, 0.55].map((z) => (
        <mesh key={z} position={[0.15, -0.29, z]} rotation={[Math.PI / 2, 0, 0]} raycast={ignorePointer}>
          <cylinderGeometry args={[0.08, 0.08, 0.05, 10]} />
          <meshStandardMaterial color="#171b1c" roughness={0.9} />
        </mesh>
      ))}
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
        <meshStandardMaterial color="#efb43c" roughness={0.62} />
      </mesh>
      <mesh position={[0.28, 0.38, 0]} castShadow raycast={ignorePointer}>
        <boxGeometry args={[0.48, 0.32, 0.62]} />
        <meshStandardMaterial color="#e8eeeb" roughness={0.5} />
      </mesh>
      {[-0.38, 0.38].flatMap((x) => [-0.38, 0.38].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, -0.2, z]} rotation={[Math.PI / 2, 0, 0]} raycast={ignorePointer}>
          <cylinderGeometry args={[0.13, 0.13, 0.08, 10]} />
          <meshStandardMaterial color="#202526" />
        </mesh>
      )))}
    </group>
  );
}

function Tree({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale} raycast={ignorePointer}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.11, 0.9, 7]} />
        <meshStandardMaterial color="#76553b" roughness={1} />
      </mesh>
      <mesh position={[0, 1.15, 0]} castShadow>
        <coneGeometry args={[0.62, 1.45, 8]} />
        <meshStandardMaterial color="#315f42" roughness={0.95} />
      </mesh>
    </group>
  );
}

function AirportGround({ onDown, onMove, onUp }: { onDown: (point: WorldPoint) => void; onMove: (point: WorldPoint) => void; onUp: (point: WorldPoint) => void }) {
  const pointFromEvent = (event: ThreeEvent<PointerEvent>): WorldPoint => ({ x: event.point.x, z: event.point.z });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow onPointerDown={(event) => { event.stopPropagation(); onDown(pointFromEvent(event)); }} onPointerMove={(event) => { event.stopPropagation(); onMove(pointFromEvent(event)); }} onPointerUp={(event) => { event.stopPropagation(); onUp(pointFromEvent(event)); }}>
        <planeGeometry args={[80, 80, 1, 1]} />
        <meshStandardMaterial color="#66865f" roughness={1} />
      </mesh>
      <mesh position={[-25, -0.02, 18]} rotation={[-Math.PI / 2, 0.18, 0]} raycast={ignorePointer}>
        <circleGeometry args={[12, 32]} />
        <meshStandardMaterial color="#78966a" roughness={1} />
      </mesh>
      <mesh position={[28, -0.015, -18]} rotation={[-Math.PI / 2, -0.25, 0]} raycast={ignorePointer}>
        <circleGeometry args={[15, 32]} />
        <meshStandardMaterial color="#587953" roughness={1} />
      </mesh>
    </group>
  );
}

function AirportWorld(props: SceneProps) {
  const controlsEnabled = props.activeTool === "navigate";
  const trees = useMemo(() => [
    [-31, -26, 1.2], [-27, -29, 0.9], [-22, -31, 1.1], [-33, -18, 1], [-29, 24, 1.15], [-24, 29, 0.9],
    [28, 27, 1.1], [33, 21, 0.85], [30, -27, 1], [24, -31, 1.2], [36, -11, 0.9], [-36, 8, 1.1],
  ] as Array<[number, number, number]>, []);

  return (
    <>
      <color attach="background" args={["#9fc4cf"]} />
      <fog attach="fog" args={["#a8c7ce", 48, 98]} />
      <hemisphereLight args={["#eaf7ff", "#3d5036", 1.45]} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[22, 34, 16]} intensity={2.45} color="#fff3d5" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-38} shadow-camera-right={38} shadow-camera-top={38} shadow-camera-bottom={-38} shadow-bias={-0.00025} />
      <AirportGround onDown={props.onGroundDown} onMove={props.onGroundMove} onUp={props.onGroundUp} />

      <mesh position={[0, 0.035, 10.9]} receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[32, 0.055, 1.1]} />
        <meshStandardMaterial color="#555e5d" roughness={0.94} />
      </mesh>
      <mesh position={[-17, 0.04, 6]} rotation={[0, Math.PI / 2, 0]} receiveShadow raycast={ignorePointer}>
        <boxGeometry args={[11, 0.06, 1.1]} />
        <meshStandardMaterial color="#555e5d" roughness={0.94} />
      </mesh>
      {trees.map(([x, z, scale]) => <Tree key={`${x}-${z}`} x={x} z={z} scale={scale} />)}

      {props.objects.map((object) => <AirportObjectMesh key={object.id} object={object} />)}
      {props.previewObject && <AirportObjectMesh object={props.previewObject} preview />}
      <Aircraft routeIndex={0} speed={props.speed} />
      <Aircraft routeIndex={1} speed={props.speed} />
      <ServiceVehicle speed={props.speed} />

      <MapControls enabled={controlsEnabled} makeDefault enableDamping dampingFactor={0.08} screenSpacePanning={false} minDistance={18} maxDistance={62} minPolarAngle={0.62} maxPolarAngle={1.28} maxAzimuthAngle={Math.PI} minAzimuthAngle={-Math.PI} target={[0, 0, 0]} />
    </>
  );
}

export default function AirportScene(props: SceneProps) {
  return (
    <Canvas className="airport-canvas" camera={{ position: [27, 28, 35], fov: 43, near: 0.1, far: 150 }} shadows dpr={[1, 1.7]} gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}>
      <AirportWorld {...props} />
    </Canvas>
  );
}
