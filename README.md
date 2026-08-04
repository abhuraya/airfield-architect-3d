# Airfield Architect 3D

A mobile-first, installable 3D airport construction and management prototype.

## Current playable systems

- Angled 3D management camera with pan, orbit, and pinch-to-zoom
- Freeform runway and taxiway construction by dragging across the terrain
- Tap placement for terminals, gates, hangars, and control towers
- Working construction costs and airport cash balance
- Animated aircraft and airport service traffic
- Flight schedule with additional flight contracts
- Staff roster with functional hiring controls
- Pause, 1×, 2×, and 4× simulation speeds
- Passenger, reputation, and mission progress
- Automatic local saving
- Landscape-oriented installable web app shell

## Run locally

```bash
npm install
npm run dev
```

Open the address shown by Vite on a desktop or mobile browser.

## Production build

```bash
npm run build
```

## Controls

- Select **Navigate** to pan, rotate, and zoom the camera.
- Select **Runway** or **Taxiway**, then drag across the terrain.
- Select another building and tap open terrain to place it.
- Use the left navigation to open Flights and Staff.
- Use the time controls in the upper-right corner to pause or accelerate the simulation.

## Roadmap

The architecture is ready to expand toward passenger pathfinding, airline contracts, baggage systems, weather, maintenance, terminal interiors, emergencies, research, and native Android/iOS packaging.
