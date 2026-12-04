import { Run } from "./game/run";
import { drawRun, drawTitle } from "./game/view";

let run: Run | undefined;
let best = 0;
let clock = 0;

globalThis.BOOT = function BOOT() {
  best = pmem(0);
};

globalThis.TIC = function TIC() {
  clock++;
  const action = btnp(4);
  const back = btnp(5);

  if (!run) {
    if (action) {
      run = new Run();
      sfx(2, "C-5", 20, 1, 9);
    } else {
      drawTitle(clock, best);
      return;
    }
  } else if (run.phase === "failed" || run.phase === "complete") {
    if (action) run = new Run();
    else if (back) run = undefined;
  } else if (run.phase === "paused") {
    if (back || action) run.phase = "playing";
  } else if (run.phase === "relay") {
    run.relayFrames--;
    if (run.relayFrames <= 0 || action) run.nextSector();
  } else if (back) {
    run.phase = "paused";
  } else {
    run.tick(
      Number(btn(3)) - Number(btn(2)),
      Number(btn(1)) - Number(btn(0)),
      action,
    );
    if (run.score > best && run.hasEnded()) {
      best = run.score;
      pmem(0, best);
    }
  }

  if (run) drawRun(run, clock, best);
  else drawTitle(clock, best);
};
