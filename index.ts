const cells = [
  [194, 36], [42, 94], [72, 34], [198, 98], [118, 62],
] as const;
const start = { x: 120, y: 68 };
const halfSize = 16;
const ticksPerSecond = 60;
const roundTicks = 15 * ticksPerSecond;
let x = start.x;
let y = start.y;
let collected = 0;
let remaining = roundTicks;

globalThis.TIC = function TIC() {
  if (btnp(4)) {
    x = start.x;
    y = start.y;
    collected = 0;
    remaining = roundTicks;
  }

  if (remaining > 0 && collected < cells.length) {
    if (btn(0)) y -= 2;
    if (btn(1)) y += 2;
    if (btn(2)) x -= 2;
    if (btn(3)) x += 2;
    x = Math.max(halfSize, Math.min(240 - halfSize, x));
    y = Math.max(16 + halfSize, Math.min(120 - halfSize, y));

    const [cellX, cellY] = cells[collected];
    if (Math.abs(x - cellX) <= halfSize && Math.abs(y - cellY) <= halfSize) {
      collected++;
    }
    remaining--;
  }

  cls(0);
  rect(0, 16, 240, 104, 15);
  if (collected < cells.length) {
    const [cellX, cellY] = cells[collected];
    circ(cellX, cellY, 7, 3);
    circ(cellX - 1, cellY - 1, 5, 4);
  }
  const sprite = remaining % ticksPerSecond < ticksPerSecond / 2 ? 1 : 3;
  spr(sprite, x - halfSize, y - halfSize, 14, 2, 0, 0, 2, 2);

  print("CELL RUN", 6, 5, 12);
  print(`CELLS ${collected}/${cells.length}`, 88, 5, 4);
  print(`TIME ${Math.ceil(remaining / ticksPerSecond)}`, 186, 5, 12);

  let message = "ARROWS MOVE   Z RESTART";
  if (collected === cells.length) message = "RELAY ONLINE   Z PLAY AGAIN";
  else if (remaining === 0) message = "TIME UP   Z RETRY";
  print(message, 6, 126, 12);
};
