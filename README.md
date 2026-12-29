# Five Nights of Dustin

A cel-shaded survival horror night-shift game. Survive five escalating nights from **12:00 AM to 6:00 AM** by monitoring security cameras, conserving power, and locking the left and right blast doors before the suits reach the office.

## Running Locally

### Quickest (no server or install needed)

Open **`play.html`** directly in your browser (double-click it from the repo root). It uses the prebuilt `public/bundle/` scripts and `./src/assets/` images, so it works offline right out of the repo.

### Built `dist/index.html`

```bash
npm install --legacy-peer-deps
npm run build
```

Then open **`dist/index.html`** directly in your browser (double-click works — no dev server required).

### Dev Server

```bash
npm install --legacy-peer-deps
npm run dev
```

Note: The root `index.html` is the Vite source entry point for `npm run dev` (it loads uncompiled TypeScript/JSX), so double-clicking root `index.html` will show a blank page — use **`play.html`** or **`dist/index.html`** instead.

## Controls

### Office & Security System

| Action | Keyboard | Mouse / On-Screen |
| --- | --- | --- |
| Look left / right | `A` / `D` or `←` / `→` | Move cursor left or right across the screen |
| Toggle CCTV camera monitor | `Space` | Click the **Open Cameras / Close Cameras** bar at the bottom |
| Toggle left blast door | `Q` | Click the left doorway **Door** button |
| Toggle right blast door | `E` | Click the right doorway **Door** button |
| Toggle left hallway light | `Z` | Click the left doorway **Light** button |
| Toggle right hallway light | `C` | Click the right doorway **Light** button |
| Switch cameras | — | Click any camera button on the bottom-right floor map |
| Mute / unmute audio | — | Click the speaker button in the top-left corner |
| Return to title menu | — | Click **Menu** in the top-left corner |

### Title Screen

- **Night 1 – Night 5**: Choose a shift. Nights 2–5 unlock sequentially as each previous night is cleared.
- **Start Night**: Begins the selected shift.
- **Test Jumpscare**: Cycles through all six unique suit jumpscares (Rusted Bear, Indigo Bunny, Yellow Chicken, Crimson Fox, Golden Bear, and Blackout Bear).
- **Reset progress**: Clears saved night unlocks in local browser storage.

### Easter Egg

- Click the bear's nose on the office wall poster to honk it.

## Camera Roster

| Camera | Room | Notes |
| --- | --- | --- |
| `CAM 1A` | Show Stage | Starting position for Rusted Bear, Indigo Bunny, and Yellow Chicken |
| `CAM 1B` | Dining Area | Main hall path |
| `CAM 1C` | Pirate Cove | Watch Crimson Fox behind the curtain |
| `CAM 2A` | West Hall | Left approach toward the office; watch for sprinting footsteps |
| `CAM 2B` | W. Hall Corner | Left corner; rare Golden Bear poster hallucination |
| `CAM 3` | Supply Closet | Side room off West Hall |
| `CAM 4A` | East Hall | Right approach toward the office |
| `CAM 4B` | E. Hall Corner | Right corner just outside the door |
| `CAM 5` | Backstage | Empty sitting Moss Bunny suit on the floor; Indigo Bunny passes through |
| `CAM 6` | Kitchen | Audio-only feed (listen for clatter) |
| `CAM 7` | Restrooms | Right flank route for Rusted Bear and Yellow Chicken |

## Suits & How to Survive

- **Rusted Bear** *(Right Door)*: Moves along the East flank starting on Night 3. Watching him on his current camera freezes him in place. Close the **right door** (`E`) if he reaches the doorway.
- **Indigo Bunny** *(Left Door)*: Moves along the West flank. Check the **left light** (`Z`) and close the **left door** (`Q`) when spotted.
- **Yellow Chicken** *(Right Door)*: Moves along the East flank (Restrooms → Kitchen → East Hall). Check the **right light** (`C`) and close the **right door** (`E`) when spotted.
- **Crimson Fox** *(Pirate Cove → Left Door)*: Advances behind the `CAM 1C` curtain when not being watched. Checking the cameras slows it down. If you hear footsteps on the West Hall, shut the **left door** (`Q`) immediately.
- **Golden Bear** *(Office)*: May trigger after spotting it on `CAM 2B`. If it appears in the office with **IT'S ME**, raise the cameras (`Space`) right away to banish it.
- **Blackout Bear** *(Power Outage)*: Appears when power drops to `0%`. Doors and lights disable until the attack begins.

## Power & Usage

- Every active system drains power faster: base office load plus closed doors, active hallway lights, and the open camera monitor.
- Turning on a hallway light automatically switches off the opposite light, and opening the cameras turns off both hallway lights.
- Closing a blast door completely blocks hallway light behind it.
- Your highest cleared night is saved automatically in your browser's `localStorage`.
- https://hphan01.github.io/ai-fnaf/
