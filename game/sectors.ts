export const field = { cols: 30, rows: 13, top: 18, tile: 8 };

export interface Point {
  x: number;
  y: number;
}

interface Patrol {
  from: Point;
  to: Point;
  halfPeriod: number;
  offset: number;
}

interface Sector {
  name: string;
  mapRow: number;
  relay: Point;
  cells: Point[];
  patrols: Patrol[];
}

function tile(col: number, row: number): Point {
  return { x: col * field.tile + 4, y: row * field.tile + 4 };
}

export const sectors: Sector[] = [
  {
    name: "FLOODGATE",
    mapRow: 0,
    relay: tile(3, 9),
    cells: [tile(5, 3), tile(23, 2), tile(26, 6)],
    patrols: [
      { from: tile(3, 7), to: tile(13, 7), halfPeriod: 108, offset: 21 },
      { from: tile(21, 4), to: tile(27, 4), halfPeriod: 72, offset: 58 },
    ],
  },
  {
    name: "SPILLWAY",
    mapRow: field.rows,
    relay: tile(26, 9),
    cells: [tile(4, 3), tile(12, 9), tile(23, 2)],
    patrols: [
      { from: tile(3, 5), to: tile(9, 5), halfPeriod: 62, offset: 10 },
      { from: tile(11, 5), to: tile(18, 5), halfPeriod: 66, offset: 52 },
      { from: tile(19, 7), to: tile(28, 7), halfPeriod: 81, offset: 90 },
    ],
  },
];
