import { field, Point, sectors } from "./sectors";

export const maxHull = 3;
export const dashRecharge = 48;
export type Phase = "playing" | "paused" | "relay" | "failed" | "complete";
export type Facing = 0 | 1 | 2 | 3;

interface Cell extends Point {
  collected: boolean;
}

interface Drone extends Point {
  facing: Facing;
}

interface Spark extends Point {
  dx: number;
  dy: number;
  life: number;
  color: number;
}

function near(a: Point, b: Point, radius: number): boolean {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= radius ** 2;
}

export class Run {
  phase: Phase = "playing";
  sectorIndex = 0;
  sector = sectors[0];
  player = { ...this.sector.relay };
  cells: Cell[] = [];
  drones: Drone[] = [];
  sparks: Spark[] = [];
  score = 0;
  hull = maxHull;
  collected = 0;
  frames = 0;
  relayFrames = 0;
  dashCooldown = 0;
  dashFrames = 0;
  hitFrames = 0;
  facing: Facing = 1;
  private dashX = 1;
  private dashY = 0;

  constructor() {
    this.loadSector();
  }

  hasEnded(): boolean {
    return this.phase === "complete" || this.phase === "failed";
  }

  nextSector(): void {
    this.sectorIndex++;
    this.hull = Math.min(this.hull + 1, maxHull);
    this.loadSector();
  }

  private loadSector(): void {
    this.sector = sectors[this.sectorIndex];
    this.player = { ...this.sector.relay };
    this.cells = this.sector.cells.map(cell => ({ ...cell, collected: false }));
    this.drones = this.sector.patrols.map(patrol => ({ ...patrol.from, facing: 1 }));
    this.sparks = [];
    this.collected = 0;
    this.frames = 0;
    this.dashCooldown = 0;
    this.dashFrames = 0;
    this.hitFrames = 0;
    this.phase = "playing";
    this.updateDrones();
  }

  private isSolid(x: number, y: number): boolean {
    const col = Math.floor(x / field.tile);
    const row = Math.floor(y / field.tile);
    return col < 0 || row < 0 || col >= field.cols || row >= field.rows
      || mget(col, this.sector.mapRow + row) >= 16;
  }

  private canMove(x: number, y: number): boolean {
    const radius = 3;
    return !this.isSolid(x - radius, y - radius)
      && !this.isSolid(x + radius, y - radius)
      && !this.isSolid(x - radius, y + radius)
      && !this.isSolid(x + radius, y + radius);
  }

  private updateDrones(): void {
    for (let i = 0; i < this.drones.length; i++) {
      const drone = this.drones[i];
      const patrol = this.sector.patrols[i];
      const cycle = (this.frames + patrol.offset) % (patrol.halfPeriod * 2);
      const progress = 1 - Math.abs(cycle / patrol.halfPeriod - 1);
      drone.x = patrol.from.x + (patrol.to.x - patrol.from.x) * progress;
      drone.y = patrol.from.y + (patrol.to.y - patrol.from.y) * progress;
      drone.facing = cycle < patrol.halfPeriod ? 1 : 3;
    }
  }

  private burst(point: Point, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count + this.frames / 10;
      this.sparks.push({
        ...point,
        dx: Math.cos(angle) * (0.5 + i % 3 * 0.22),
        dy: Math.sin(angle) * (0.5 + i % 3 * 0.22),
        life: 14 + i % 5,
        color,
      });
    }
  }

  private updateSparks(): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const spark = this.sparks[i];
      spark.x += spark.dx;
      spark.y += spark.dy;
      if (--spark.life <= 0) this.sparks.splice(i, 1);
    }
  }

  tick(dx: number, dy: number, dash: boolean): void {
    this.frames++;
    this.dashCooldown = Math.max(0, this.dashCooldown - 1);
    this.hitFrames = Math.max(0, this.hitFrames - 1);
    this.updateSparks();

    if (this.dashFrames === 0 && (dx !== 0 || dy !== 0)) {
      this.facing = dx > 0 ? 1 : dx < 0 ? 3 : dy > 0 ? 2 : 0;
      const magnitude = dx !== 0 && dy !== 0 ? Math.SQRT1_2 : 1;
      this.dashX = dx * magnitude;
      this.dashY = dy * magnitude;
    }
    if (dash && this.dashCooldown === 0) {
      this.dashFrames = 8;
      this.dashCooldown = dashRecharge;
      sfx(1, "G-3", 11, 0, 10);
    }

    const dashing = this.dashFrames > 0;
    const speed = dashing ? 3.1 : 1.25;
    const moving = dashing || dx !== 0 || dy !== 0;
    if (moving) {
      const x = this.player.x + this.dashX * speed;
      const y = this.player.y + this.dashY * speed;
      if (this.canMove(x, this.player.y)) this.player.x = x;
      if (this.canMove(this.player.x, y)) this.player.y = y;
    }
    if (dashing) {
      this.dashFrames--;
      this.burst(this.player, 6, 2);
    }
    this.updateDrones();

    for (const cell of this.cells) {
      if (cell.collected || !near(cell, this.player, 8)) continue;
      cell.collected = true;
      this.collected++;
      this.score += 150;
      this.burst(cell, 9, 12);
      sfx(0, "C-5", 20, 1, 12);
    }

    if (this.collected === this.cells.length && near(this.player, this.sector.relay, 9)) {
      this.score += 300 + this.hull * 50 + Math.max(0, 600 - Math.floor(this.frames / 6));
      this.burst(this.sector.relay, 6, 16);
      this.relayFrames = 100;
      this.phase = this.sectorIndex === sectors.length - 1 ? "complete" : "relay";
      sfx(2, "C-5", 28, 1, 12);
      return;
    }

    if (this.hitFrames === 0 && !dashing && this.drones.some(drone => near(drone, this.player, 7))) {
      this.hull--;
      this.hitFrames = 72;
      this.burst(this.player, 11, 14);
      sfx(3, "C-2", 24, 2, 14);
      if (this.hull === 0) this.phase = "failed";
    }
  }
}
