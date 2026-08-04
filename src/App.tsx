import { useEffect, useMemo, useState } from "react";
import AirportScene from "./AirportScene";
import Hud from "./Hud";
import {
  BUILD_INFO,
  INITIAL_FLIGHTS,
  INITIAL_OBJECTS,
  INITIAL_STAFF,
  createAirportObject,
  formatMoney,
  isBuildType,
  isLinearTool,
  objectCost,
} from "./game";
import type { AirportObject, Flight, Panel, StaffRole, Tool, WorldPoint } from "./game";

const SAVE_KEY = "airfield-architect-save-v1";
const STARTING_CASH = 2_500_000;

type SaveData = {
  objects: AirportObject[];
  flights: Flight[];
  staff: StaffRole[];
  cash: number;
  passengers: number;
  gameMinutes: number;
};

function loadGame(): SaveData {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (!saved) throw new Error("No save");
    const parsed = JSON.parse(saved) as Partial<SaveData>;
    if (!Array.isArray(parsed.objects) || !Array.isArray(parsed.flights) || !Array.isArray(parsed.staff)) {
      throw new Error("Invalid save");
    }
    return {
      objects: parsed.objects,
      flights: parsed.flights,
      staff: parsed.staff,
      cash: typeof parsed.cash === "number" ? parsed.cash : STARTING_CASH,
      passengers: typeof parsed.passengers === "number" ? parsed.passengers : 86,
      gameMinutes: typeof parsed.gameMinutes === "number" ? parsed.gameMinutes : 8 * 60 + 35,
    };
  } catch {
    return {
      objects: INITIAL_OBJECTS,
      flights: INITIAL_FLIGHTS,
      staff: INITIAL_STAFF,
      cash: STARTING_CASH,
      passengers: 86,
      gameMinutes: 8 * 60 + 35,
    };
  }
}

function makeNewFlight(index: number): Flight {
  const options = [
    ["Desert Star", "Dubai", "A330"],
    ["Northern Link", "Toronto", "B787"],
    ["Island Hopper", "Honolulu", "A321"],
    ["Alpine Jet", "Zurich", "A220"],
    ["Coastal Air", "San Diego", "B737"],
  ];
  const option = options[index % options.length];
  const hour = 11 + Math.floor(index / 2);
  const minute = index % 2 === 0 ? "15" : "50";
  return {
    id: `contract-${Date.now()}-${index}`,
    code: `AA ${310 + index}`,
    airline: option[0],
    city: option[1],
    aircraft: option[2],
    time: `${String(hour).padStart(2, "0")}:${minute}`,
    status: "Scheduled",
    gate: `A${(index % 3) + 1}`,
  };
}

export default function App() {
  const [initial] = useState(loadGame);
  const [objects, setObjects] = useState<AirportObject[]>(initial.objects);
  const [flights, setFlights] = useState<Flight[]>(initial.flights);
  const [staff, setStaff] = useState<StaffRole[]>(initial.staff);
  const [cash, setCash] = useState(initial.cash);
  const [passengers, setPassengers] = useState(initial.passengers);
  const [gameMinutes, setGameMinutes] = useState(initial.gameMinutes);
  const [speed, setSpeed] = useState(1);
  const [tool, setTool] = useState<Tool>("navigate");
  const [panel, setPanel] = useState<Panel>("build");
  const [cursor, setCursor] = useState<WorldPoint | null>(null);
  const [dragStart, setDragStart] = useState<WorldPoint | null>(null);
  const [notice, setNotice] = useState("Airport loaded — select a tool to begin building");

  const day = 1 + Math.floor(gameMinutes / (24 * 60));
  const reputation = Math.min(98, 66 + Math.floor(passengers / 60) + Math.max(0, objects.length - INITIAL_OBJECTS.length));

  const previewObject = useMemo(() => {
    if (!cursor || !isBuildType(tool)) return null;
    if (isLinearTool(tool)) {
      if (!dragStart) return null;
      return createAirportObject(tool, cursor, dragStart);
    }
    return createAirportObject(tool, cursor);
  }, [cursor, dragStart, tool]);

  useEffect(() => {
    if (speed === 0) return;
    const timer = window.setInterval(() => {
      setGameMinutes((minutes) => minutes + speed * 4);
      setPassengers((count) => count + Math.max(1, Math.round(speed * flights.length * 0.38)));
      setCash((balance) => balance + speed * flights.length * 420);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [flights.length, speed]);

  useEffect(() => {
    const save: SaveData = { objects, flights, staff, cash, passengers, gameMinutes };
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  }, [cash, flights, gameMinutes, objects, passengers, staff]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setTool("navigate");
        setDragStart(null);
      }
      if (event.key.toLowerCase() === "b") setPanel("build");
      if (event.key.toLowerCase() === "f") setPanel("flights");
      if (event.key.toLowerCase() === "s") setPanel("staff");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const placeObject = (end: WorldPoint, start?: WorldPoint) => {
    if (!isBuildType(tool)) return;
    const object = createAirportObject(tool, end, start);
    const cost = objectCost(object);
    if (cash < cost) {
      setNotice(`Insufficient funds — ${BUILD_INFO[tool].label} requires ${formatMoney(cost)}`);
      return;
    }
    setObjects((current) => [...current, object]);
    setCash((balance) => balance - cost);
    setNotice(`${BUILD_INFO[tool].label} constructed for ${formatMoney(cost)}`);
  };

  const handleGroundDown = (point: WorldPoint) => {
    setCursor(point);
    if (!isBuildType(tool)) return;
    if (isLinearTool(tool)) {
      setDragStart(point);
      return;
    }
    placeObject(point);
  };

  const handleGroundMove = (point: WorldPoint) => {
    setCursor(point);
  };

  const handleGroundUp = (point: WorldPoint) => {
    setCursor(point);
    if (isLinearTool(tool) && dragStart) placeObject(point, dragStart);
    setDragStart(null);
  };

  const handleTool = (nextTool: Tool) => {
    setTool(nextTool);
    setDragStart(null);
    if (nextTool !== "navigate") setPanel("build");
  };

  const handlePanel = (nextPanel: Panel) => {
    setPanel(nextPanel);
    if (nextPanel !== "build") {
      setTool("navigate");
      setDragStart(null);
    }
  };

  const handleHire = (staffId: string) => {
    const role = staff.find((item) => item.id === staffId);
    if (!role) return;
    const signingCost = role.salary * 2;
    if (cash < signingCost) {
      setNotice(`Hiring requires ${formatMoney(signingCost)} in onboarding costs`);
      return;
    }
    setCash((balance) => balance - signingCost);
    setStaff((current) => current.map((item) => item.id === staffId ? { ...item, count: item.count + 1 } : item));
    setNotice(`${role.name} employee hired`);
  };

  const handleAddFlight = () => {
    const contractCost = 25_000;
    if (cash < contractCost) {
      setNotice("A new flight contract requires $25K");
      return;
    }
    const nextFlight = makeNewFlight(flights.length);
    setFlights((current) => [...current, nextFlight]);
    setCash((balance) => balance - contractCost);
    setNotice(`${nextFlight.airline} contract signed — service to ${nextFlight.city}`);
  };

  const handleUndo = () => {
    if (objects.length <= INITIAL_OBJECTS.length) return;
    const last = objects[objects.length - 1];
    const refund = Math.round(objectCost(last) * 0.7);
    setObjects((current) => current.slice(0, -1));
    setCash((balance) => balance + refund);
    setNotice(`Construction undone — ${formatMoney(refund)} refunded`);
  };

  const handleReset = () => {
    if (!window.confirm("Reset the airport and erase this local save?")) return;
    setObjects(INITIAL_OBJECTS);
    setFlights(INITIAL_FLIGHTS);
    setStaff(INITIAL_STAFF);
    setCash(STARTING_CASH);
    setPassengers(86);
    setGameMinutes(8 * 60 + 35);
    setSpeed(1);
    setTool("navigate");
    setPanel("build");
    setDragStart(null);
    setNotice("A new regional airport is ready for development");
  };

  return (
    <main className={`game-shell tool-${tool}`}>
      <AirportScene
        objects={objects}
        previewObject={previewObject}
        activeTool={tool}
        speed={speed}
        onGroundDown={handleGroundDown}
        onGroundMove={handleGroundMove}
        onGroundUp={handleGroundUp}
      />
      <Hud
        cash={cash}
        reputation={reputation}
        passengers={passengers}
        day={day}
        gameMinutes={gameMinutes}
        speed={speed}
        tool={tool}
        panel={panel}
        flights={flights}
        staff={staff}
        objectCount={objects.length}
        notice={notice}
        onSpeed={setSpeed}
        onTool={handleTool}
        onPanel={handlePanel}
        onHire={handleHire}
        onAddFlight={handleAddFlight}
        onUndo={handleUndo}
        onReset={handleReset}
      />
    </main>
  );
}
