import type { BuildType, Flight, Panel, StaffRole, Tool } from "./game";
import { BUILD_INFO, formatGameTime, formatMoney } from "./game";

type HudProps = {
  cash: number;
  reputation: number;
  passengers: number;
  day: number;
  gameMinutes: number;
  speed: number;
  tool: Tool;
  panel: Panel;
  flights: Flight[];
  staff: StaffRole[];
  objectCount: number;
  notice: string;
  onSpeed: (speed: number) => void;
  onTool: (tool: Tool) => void;
  onPanel: (panel: Panel) => void;
  onHire: (staffId: string) => void;
  onAddFlight: () => void;
  onUndo: () => void;
  onReset: () => void;
};

const buildTypes = Object.keys(BUILD_INFO) as BuildType[];

function TopBar({ cash, reputation, passengers, day, gameMinutes, speed, onSpeed, onReset }: Pick<
  HudProps,
  "cash" | "reputation" | "passengers" | "day" | "gameMinutes" | "speed" | "onSpeed" | "onReset"
>) {
  return (
    <header className="top-bar">
      <div className="brand-block">
        <div className="brand-mark" aria-hidden="true">✈</div>
        <div>
          <strong>AIRFIELD ARCHITECT</strong>
          <span>REGIONAL FIELD · ALPHA 0.1</span>
        </div>
      </div>

      <div className="airport-stats">
        <div className="stat-block">
          <span>AVAILABLE FUNDS</span>
          <strong>{formatMoney(cash)}</strong>
        </div>
        <div className="stat-block hide-compact">
          <span>REPUTATION</span>
          <strong>{reputation}%</strong>
        </div>
        <div className="stat-block hide-mobile">
          <span>PASSENGERS</span>
          <strong>{passengers.toLocaleString()}</strong>
        </div>
      </div>

      <div className="time-controls">
        <div className="game-clock">
          <span>DAY {day}</span>
          <strong>{formatGameTime(gameMinutes)}</strong>
        </div>
        <div className="speed-buttons" aria-label="Simulation speed">
          {[0, 1, 2, 4].map((value) => (
            <button
              key={value}
              type="button"
              className={speed === value ? "active" : ""}
              aria-label={value === 0 ? "Pause simulation" : `Set simulation speed to ${value} times`}
              onClick={() => onSpeed(value)}
            >
              {value === 0 ? "Ⅱ" : `${value}×`}
            </button>
          ))}
        </div>
        <button type="button" className="reset-button" onClick={onReset} aria-label="Reset airport">↻</button>
      </div>
    </header>
  );
}

function LeftDock({ panel, onPanel }: Pick<HudProps, "panel" | "onPanel">) {
  const items: Array<{ id: Exclude<Panel, null>; label: string; icon: string }> = [
    { id: "build", label: "Build", icon: "◇" },
    { id: "flights", label: "Flights", icon: "✈" },
    { id: "staff", label: "Staff", icon: "♟" },
  ];
  return (
    <nav className="left-dock" aria-label="Game sections">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={panel === item.id ? "active" : ""}
          onClick={() => onPanel(panel === item.id ? null : item.id)}
        >
          <span aria-hidden="true">{item.icon}</span>
          <small>{item.label}</small>
        </button>
      ))}
    </nav>
  );
}

function BuildPanel({ cash, tool, objectCount, onTool, onUndo }: Pick<HudProps, "cash" | "tool" | "objectCount" | "onTool" | "onUndo">) {
  return (
    <section className="build-panel" aria-label="Construction tools">
      <div className="panel-title build-title">
        <div>
          <span>CONSTRUCTION</span>
          <strong>Freeform build tools</strong>
        </div>
        <button type="button" className={tool === "navigate" ? "navigate active" : "navigate"} onClick={() => onTool("navigate")}>
          <span>✥</span> Navigate
        </button>
      </div>
      <div className="build-tools">
        {buildTypes.map((type) => {
          const info = BUILD_INFO[type];
          const affordable = cash >= info.cost;
          return (
            <button
              key={type}
              type="button"
              className={`${tool === type ? "active" : ""} ${affordable ? "" : "unaffordable"}`}
              onClick={() => onTool(type)}
              title={info.hint}
            >
              <span className="tool-icon" aria-hidden="true">{info.icon}</span>
              <span className="tool-copy">
                <strong>{info.label}</strong>
                <small>from {formatMoney(info.cost)}</small>
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" className="undo-button" onClick={onUndo} disabled={objectCount <= 9}>
        ↶ <span>Undo last</span>
      </button>
    </section>
  );
}

function FlightsPanel({ flights, onAddFlight, onClose }: {
  flights: Flight[];
  onAddFlight: () => void;
  onClose: () => void;
}) {
  return (
    <aside className="management-panel flights-panel">
      <div className="drawer-header">
        <div>
          <span>OPERATIONS</span>
          <h2>Flight schedule</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close flight schedule">×</button>
      </div>
      <div className="drawer-summary">
        <div><span>TODAY</span><strong>{flights.length} flights</strong></div>
        <div><span>ON TIME</span><strong>{Math.max(72, 96 - flights.length * 2)}%</strong></div>
      </div>
      <div className="flight-list">
        {flights.map((flight) => (
          <article className="flight-card" key={flight.id}>
            <div className="flight-time"><strong>{flight.time}</strong><span>{flight.gate}</span></div>
            <div className="flight-route">
              <strong>{flight.city}</strong>
              <span>{flight.airline} · {flight.code} · {flight.aircraft}</span>
            </div>
            <span className={`status-chip ${flight.status.toLowerCase()}`}>{flight.status}</span>
          </article>
        ))}
      </div>
      <button type="button" className="primary-action" onClick={onAddFlight}>+ Sign a flight contract</button>
    </aside>
  );
}

function StaffPanel({ staff, onHire, onClose }: {
  staff: StaffRole[];
  onHire: (staffId: string) => void;
  onClose: () => void;
}) {
  const total = staff.reduce((sum, role) => sum + role.count, 0);
  const payroll = staff.reduce((sum, role) => sum + role.count * role.salary, 0);
  return (
    <aside className="management-panel staff-panel">
      <div className="drawer-header">
        <div>
          <span>PEOPLE</span>
          <h2>Airport staff</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close staff panel">×</button>
      </div>
      <div className="drawer-summary">
        <div><span>EMPLOYEES</span><strong>{total}</strong></div>
        <div><span>MONTHLY PAYROLL</span><strong>{formatMoney(payroll)}</strong></div>
      </div>
      <div className="staff-list">
        {staff.map((role) => (
          <article className="staff-card" key={role.id}>
            <div className="staff-icon" aria-hidden="true">{role.icon}</div>
            <div className="staff-copy">
              <strong>{role.name}</strong>
              <span>{role.description}</span>
              <small>{formatMoney(role.salary)} monthly</small>
            </div>
            <div className="staff-count"><strong>{role.count}</strong><span>hired</span></div>
            <button type="button" onClick={() => onHire(role.id)}>Hire</button>
          </article>
        ))}
      </div>
    </aside>
  );
}

function MissionCard({ passengers }: Pick<HudProps, "passengers">) {
  const progress = Math.min(100, Math.round((passengers / 250) * 100));
  return (
    <section className="mission-card">
      <div className="mission-heading">
        <span>FIRST MILESTONE</span>
        <strong>{progress}%</strong>
      </div>
      <p>Welcome 250 passengers</p>
      <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
      <small>{Math.min(passengers, 250)} / 250 passengers</small>
    </section>
  );
}

export default function Hud(props: HudProps) {
  const activeBuild = props.tool !== "navigate" ? BUILD_INFO[props.tool] : null;
  return (
    <div className="hud-layer">
      <TopBar {...props} />
      <LeftDock panel={props.panel} onPanel={props.onPanel} />
      <MissionCard passengers={props.passengers} />

      {props.panel === "build" && (
        <BuildPanel
          cash={props.cash}
          tool={props.tool}
          objectCount={props.objectCount}
          onTool={props.onTool}
          onUndo={props.onUndo}
        />
      )}
      {props.panel === "flights" && (
        <FlightsPanel flights={props.flights} onAddFlight={props.onAddFlight} onClose={() => props.onPanel(null)} />
      )}
      {props.panel === "staff" && (
        <StaffPanel staff={props.staff} onHire={props.onHire} onClose={() => props.onPanel(null)} />
      )}

      {activeBuild && (
        <div className="placement-hint">
          <span className="pulse-dot" />
          <strong>{activeBuild.label}</strong>
          <span>{activeBuild.hint}</span>
          <button type="button" onClick={() => props.onTool("navigate")}>Done</button>
        </div>
      )}

      {props.notice && <div className="game-notice" role="status">{props.notice}</div>}
      <div className="orientation-tip">Rotate your device for the full airport view ↻</div>
    </div>
  );
}
