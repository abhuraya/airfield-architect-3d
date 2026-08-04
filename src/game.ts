export type BuildType = "runway" | "taxiway" | "terminal" | "gate" | "hangar" | "tower";
export type Tool = "navigate" | BuildType;
export type Panel = "build" | "flights" | "staff" | null;

export type WorldPoint = {
  x: number;
  z: number;
};

export type AirportObject = {
  id: string;
  type: BuildType;
  x: number;
  z: number;
  rotation: number;
  length: number;
  width: number;
};

export type Flight = {
  id: string;
  code: string;
  airline: string;
  city: string;
  aircraft: string;
  time: string;
  status: "Scheduled" | "Boarding" | "Arriving" | "Delayed";
  gate: string;
};

export type StaffRole = {
  id: string;
  name: string;
  icon: string;
  count: number;
  salary: number;
  description: string;
};

export const BUILD_INFO: Record<BuildType, { label: string; icon: string; cost: number; hint: string }> = {
  runway: { label: "Runway", icon: "━", cost: 420000, hint: "Drag to set direction and length" },
  taxiway: { label: "Taxiway", icon: "╍", cost: 85000, hint: "Drag a route between airport areas" },
  terminal: { label: "Terminal", icon: "▤", cost: 680000, hint: "Tap open ground to place" },
  gate: { label: "Gate", icon: "◉", cost: 145000, hint: "Tap near a terminal to attach" },
  hangar: { label: "Hangar", icon: "⌂", cost: 330000, hint: "Tap open ground to place" },
  tower: { label: "Tower", icon: "♜", cost: 260000, hint: "Tap for a clear view of operations" },
};

export const INITIAL_OBJECTS: AirportObject[] = [
  { id: "runway-main", type: "runway", x: 1, z: -6, rotation: 0, length: 34, width: 3.4 },
  { id: "taxiway-main", type: "taxiway", x: 1, z: 0, rotation: 0, length: 26, width: 1.25 },
  { id: "taxiway-link", type: "taxiway", x: -10.5, z: -3, rotation: Math.PI / 2, length: 6, width: 1.25 },
  { id: "terminal-main", type: "terminal", x: -2, z: 7.5, rotation: 0, length: 11, width: 5 },
  { id: "gate-a1", type: "gate", x: -6.5, z: 3.9, rotation: 0, length: 2.2, width: 2.2 },
  { id: "gate-a2", type: "gate", x: -2, z: 3.9, rotation: 0, length: 2.2, width: 2.2 },
  { id: "gate-a3", type: "gate", x: 2.5, z: 3.9, rotation: 0, length: 2.2, width: 2.2 },
  { id: "tower-main", type: "tower", x: -9.5, z: 9, rotation: 0, length: 2, width: 2 },
  { id: "hangar-main", type: "hangar", x: 11, z: 7.5, rotation: 0, length: 6, width: 5 },
];

export const INITIAL_FLIGHTS: Flight[] = [
  { id: "f1", code: "SA 201", airline: "Summit Air", city: "Kathmandu", aircraft: "A320", time: "09:20", status: "Arriving", gate: "A1" },
  { id: "f2", code: "AW 418", airline: "Atlantic Wings", city: "Boston", aircraft: "B737", time: "10:05", status: "Boarding", gate: "A2" },
  { id: "f3", code: "PC 077", airline: "Pacific Connect", city: "Hong Kong", aircraft: "A321", time: "10:40", status: "Scheduled", gate: "A3" },
];

export const INITIAL_STAFF: StaffRole[] = [
  { id: "ground", name: "Ground crew", icon: "◈", count: 8, salary: 2200, description: "Turnarounds, baggage, and ramp service" },
  { id: "security", name: "Security", icon: "◆", count: 6, salary: 2450, description: "Passenger screening and airside safety" },
  { id: "service", name: "Passenger service", icon: "●", count: 5, salary: 2050, description: "Check-in, boarding, and information" },
  { id: "maintenance", name: "Maintenance", icon: "✦", count: 4, salary: 2850, description: "Repairs buildings and airport equipment" },
];

const pointTypes = new Set<BuildType>(["terminal", "gate", "hangar", "tower"]);

export function isLinearTool(tool: Tool): tool is "runway" | "taxiway" {
  return tool === "runway" || tool === "taxiway";
}

export function isBuildType(tool: Tool): tool is BuildType {
  return tool !== "navigate";
}

function createId(type: BuildType): string {
  return `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createAirportObject(type: BuildType, end: WorldPoint, start?: WorldPoint): AirportObject {
  if (pointTypes.has(type) || !start) {
    const dimensions: Record<Exclude<BuildType, "runway" | "taxiway">, [number, number]> = {
      terminal: [9, 5],
      gate: [2.2, 2.2],
      hangar: [6, 5],
      tower: [2, 2],
    };
    const [length, width] = dimensions[type as Exclude<BuildType, "runway" | "taxiway">] ?? [4, 4];
    return { id: createId(type), type, x: end.x, z: end.z, rotation: 0, length, width };
  }

  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const minimum = type === "runway" ? 10 : 3;
  const length = Math.max(minimum, Math.hypot(dx, dz));
  const rotation = -Math.atan2(dz, dx);
  return {
    id: createId(type),
    type,
    x: (start.x + end.x) / 2,
    z: (start.z + end.z) / 2,
    rotation,
    length,
    width: type === "runway" ? 3.4 : 1.25,
  };
}

export function objectCost(object: AirportObject): number {
  const base = BUILD_INFO[object.type].cost;
  if (object.type === "runway") return Math.round(base * (object.length / 18));
  if (object.type === "taxiway") return Math.round(base * (object.length / 8));
  return base;
}

export function formatMoney(value: number): string {
  if (Math.abs(value) >= 1000000) return `$${(value / 1000000).toFixed(2)}M`;
  if (Math.abs(value) >= 1000) return `$${Math.round(value / 1000)}K`;
  return `$${Math.round(value)}`;
}

export function formatGameTime(minutes: number): string {
  const normalized = minutes % (24 * 60);
  const hours = Math.floor(normalized / 60);
  const mins = Math.floor(normalized % 60);
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}
