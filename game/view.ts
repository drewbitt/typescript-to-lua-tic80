import { dashRecharge, maxHull, Run } from "./run";
import { field } from "./sectors";

const ink = 0;
const sea = 1;
const slate = 2;
const steel = 3;
const blue = 4;
const teal = 5;
const mint = 6;
const ice = 7;
const cream = 8;
const amber = 9;
const rust = 10;
const coral = 11;
const white = 12;
const mist = 13;

const ship = 256;
const drone = 257;
const cell = 258;
const relayDark = 259;
const relayLit = 260;

function small(text: string, x: number, y: number, color: number): void {
  print(text, x, y, color, false, 1, true);
}

function center(text: string, y: number, color: number, scale = 1, compact = false): void {
  const width = print(text, 0, -20, color, false, scale, compact);
  print(text, Math.floor((240 - width) / 2), y, color, false, scale, compact);
}

function scoreText(score: number): string {
  return ("00000" + score).slice(-5);
}

function rain(clock: number, left: number, top: number, width: number, height: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const x = left + (i * 73 + clock) % width;
    const y = top + (i * 41 + clock * 2) % height;
    line(x, y, x - 1, y + 2, i % 7 === 0 ? blue : steel);
  }
}

function harbor(clock: number): void {
  clip(133, 16, 107, 104);
  rect(133, 16, 107, 104, sea);
  circ(188, 54, 32, slate);
  circb(188, 54, 32, steel);
  circb(188, 54, 27, steel);
  line(133, 80, 239, 80, steel);
  rain(clock, 133, 17, 107, 100, 24);

  for (let i = 0; i < 10; i++) {
    const x = 135 + i * 11;
    const height = 9 + (i * 7) % 21;
    rect(x, 81 - height, 9, height, ink);
    line(x, 81 - height, x + 7, 81 - height, steel);
    pix(x + 2, 85 - height, i % 3 === 0 ? amber : blue);
  }
  rect(133, 82, 107, 37, sea);
  for (let i = 0; i < 21; i++) {
    const x = 136 + (i * 47 + Math.floor(clock / 6)) % 103;
    const y = 84 + i * 11 % 33;
    line(x, y, x + 4 + i % 10, y, i % 4 === 0 ? blue : steel);
  }

  const sweep = Math.floor(Math.sin(clock / 54) * 7);
  tri(194, 44, 240, 42 + sweep, 240, 58 + sweep, blue);
  tri(194, 45, 240, 47 + sweep, 240, 52 + sweep, teal);
  line(195, 44, 240, 49 + sweep, mint);

  tri(190, 49, 177, 88, 203, 88, ink);
  line(186, 50, 175, 88, blue);
  line(194, 50, 204, 88, steel);
  line(183, 61, 198, 68, steel);
  line(198, 68, 180, 75, blue);
  line(180, 75, 202, 85, steel);
  line(203, 85, 178, 85, blue);
  rect(183, 39, 15, 12, ink);
  rect(185, 41, 11, 7, teal);
  rect(188, 42, 5, 5, ice);
  line(180, 50, 201, 50, mint);
  line(185, 37, 196, 37, blue);
  line(190, 29, 190, 37, mist);
  pix(190, 28, clock % 60 < 30 ? amber : rust);
  rect(167, 88, 47, 6, ink);
  line(165, 88, 216, 88, blue);
  line(172, 94, 210, 94, steel);
  for (let i = 0; i < 8; i++) {
    const x = 181 + (i * 11 + clock) % 21;
    line(x, 96 + i * 2, x + 3 + i % 3, 96 + i * 2, i % 2 === 0 ? teal : blue);
  }
  spr(ship, 220, 95, ink, 1, 0, 3);
  line(228, 99, 237, 99, teal);
  clip();
}

export function drawTitle(clock: number, best: number): void {
  cls(ink);
  harbor(clock);
  rect(12, 6, 4, 4, clock % 60 < 30 ? amber : rust);
  small("DISTRESS SIGNAL", 21, 5, mist);
  small("BEST " + scoreText(best), 182, 5, mist);
  line(12, 15, 228, 15, blue);

  print("NIGHT", 14, 29, blue, true, 4);
  print("NIGHT", 12, 26, white, true, 4);
  print("RELAY", 14, 58, rust, true, 4);
  print("RELAY", 12, 55, amber, true, 4);
  small("RESTORE THE HARBOR GRID", 13, 86, mist);

  rect(12, 100, 89, 14, amber);
  small("Z", 17, 104, ink);
  line(26, 102, 26, 111, rust);
  small("LAUNCH RUN", 33, 104, ink);

  line(12, 120, 228, 120, blue);
  small("ARROWS MOVE    Z DASH    X PAUSE", 12, 126, mist);
  small("BY ANDREW", 191, 126, mist);
}

function drawField(run: Run, clock: number): void {
  const { top, cols, rows, tile } = field;
  clip(0, top, cols * tile, rows * tile);
  map(0, run.sector.mapRow, cols, rows, 0, top);
  rain(run.frames, 0, top, cols * tile, rows * tile, 44);
  const dock = run.sector.relay;
  const powered = run.collected === run.cells.length;
  const pulse = Math.floor(clock / 4) % 12;
  circb(dock.x, dock.y + top, 8 + pulse, powered ? teal : steel);
  circb(dock.x, dock.y + top, 7, powered ? mint : blue);
  spr(powered ? relayLit : relayDark, dock.x - 4, dock.y + top - 4, ink);

  for (const battery of run.cells) {
    if (battery.collected) continue;
    const bob = Math.floor(clock / 12) % 2;
    circ(battery.x, battery.y + top, 7, slate);
    circb(battery.x, battery.y + top, 7, blue);
    spr(cell, battery.x - 4, battery.y + top - 4 - bob, ink);
    pix(battery.x + 5, battery.y + top - 4 + bob, cream);
  }

  for (const enemy of run.drones) {
    const y = enemy.y + top;
    circb(enemy.x, y, 7 + Math.floor(clock / 8) % 3, run.hitFrames > 0 ? steel : rust);
    spr(drone, enemy.x - 4, y - 4, ink, 1, 0, enemy.facing);
  }

  for (const spark of run.sparks) {
    pix(spark.x, spark.y + top, spark.life > 6 ? spark.color : blue);
  }

  if (run.hitFrames % 8 < 4) {
    const { x, y } = run.player;
    const glow = run.dashFrames > 0 ? ice : mint;
    circb(x, y + top, 5, glow);
    spr(ship, x - 4, y + top - 4, ink, 1, 0, run.facing);
  }
  clip();
}

function drawHud(run: Run): void {
  rect(0, 0, 240, 18, ink);
  line(0, 17, 239, 17, blue);
  small("SECTOR 0" + (run.sectorIndex + 1), 8, 3, mist);
  small(run.sector.name, 8, 10, white);
  line(87, 3, 87, 13, steel);
  small("POWER CELLS", 97, 3, mist);
  for (let i = 0; i < run.cells.length; i++) {
    rect(97 + i * 13, 10, 10, 4, i < run.collected ? amber : steel);
  }
  line(171, 3, 171, 13, steel);
  small("HULL", 181, 3, mist);
  for (let i = 0; i < maxHull; i++) {
    rect(181 + i * 13, 10, 10, 4, i < run.hull ? mint : steel);
  }

  rect(0, 122, 240, 14, ink);
  line(0, 122, 239, 122, blue);
  const ready = run.dashCooldown === 0;
  small("Z DASH", 8, 127, ready ? mint : mist);
  rect(36, 128, 25, 3, steel);
  rect(36, 128, Math.floor(25 * (1 - run.dashCooldown / dashRecharge)), 3, ready ? mint : teal);
  const powered = run.collected === run.cells.length;
  small(powered ? "RETURN TO RELAY" : "RECOVER THE CELLS", 78, 127, powered ? mint : mist);
  small("SCORE " + scoreText(run.score), 179, 127, white);
}

function overlay(title: string, accent: number, details: string, controls: string): void {
  rect(28, 44, 184, 53, ink);
  rectb(28, 44, 184, 53, blue);
  line(28, 44, 53, 44, accent);
  line(186, 96, 211, 96, accent);
  center(title, 52, accent, 2);
  center(details, 71, white, 1, true);
  center(controls, 84, mist, 1, true);
}

export function drawRun(run: Run, clock: number, best: number): void {
  drawField(run, clock);
  drawHud(run);
  switch (run.phase) {
    case "paused":
      overlay("PAUSED", ice, "RELAY CREW ON STANDBY", "X OR Z TO RESUME");
      break;
    case "relay":
      overlay("RELAY ONLINE", mint, "HULL REPAIRED / SPILLWAY OPEN", "Z NEXT SECTOR");
      break;
    case "failed":
      overlay("SIGNAL LOST", coral, "SCORE " + scoreText(run.score) + "   BEST " + scoreText(best), "Z RETRY   X TITLE");
      break;
    case "complete":
      overlay("GRID RESTORED", amber, "SCORE " + scoreText(run.score) + "   BEST " + scoreText(best), "Z NEW RUN   X TITLE");
      break;
  }
}
