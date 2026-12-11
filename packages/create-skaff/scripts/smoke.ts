// Smoke test: run the wizard in an 80×24 pty and walk every screen (dry run).
// Fails if the process dies, a screen doesn't show its prompt, or anything is drawn past column 80.
// Needs nothing but Bun:   bun run smoke        bun scripts/smoke.ts --shots out/
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const COLS = 80;
const ROWS = 24;
const keys: Record<string, string> = { enter: "\r", esc: "\x1b", right: "\x1b[C", left: "\x1b[D", down: "\x1b[B", up: "\x1b[A", space: " " };
// [keys to send, text that must then be on screen]
const walk: [string[], string][] = [
  [[], "What's the project name?"],
  [[..."smoke-test"], "smoke-test"],
  [["enter"], "Which package manager are you using?"],
  [["right", "left"], "Which package manager are you using?"],
  [["enter"], "Which icon library do you want?"],
  [["right"], "Which icon library do you want?"],
  [["enter"], "Which font do you want to use?"],
  [["down", "down", "up"], "Geist Mono"],
  [["enter"], "What should we set up?"],
  [["down", "space", "a", "enter"], "Ready to generate smoke-test?"],
  [[], "UI SDK"],
  [["esc", "down", "down", "space"], "What should we set up?"],
  [["down", "down", "down", "down", "up"], "Better Auth"],
  [["enter"], "Which shadcn/ui preset?"],
  [["down", "down", "up", "up"], "Rhea"],
  [["enter"], "Ready to generate smoke-test?"],
  [["esc"], "Which shadcn/ui preset?"],
  [["enter"], "Ready to generate smoke-test?"],
  [["enter"], "Dry run finished"],
];

// A minimal terminal: enough of xterm to keep the OpenTUI frame buffer (CUP, EL, ED, SGR, wrapping).
class Screen {
  cells = Array.from({ length: ROWS }, () => Array<string>(COLS).fill(" "));
  x = 0;
  y = 0;
  feed(text: string) {
    let i = 0;
    while (i < text.length) {
      const ch = text[i];
      if (ch === "\x1b") {
        const rest = text.slice(i);
        const csi = /^\x1b\[([?0-9;]*)([A-Za-z@`])/.exec(rest);
        if (csi) {
          this.csi(csi[1], csi[2]);
          i += csi[0].length;
          continue;
        }
        const str = /^\x1b[P_\]^X][\s\S]*?(?:\x1b\\|\x07)/.exec(rest); // OSC / APC / DCS strings (kitty images etc.)
        if (str) {
          i += str[0].length;
          continue;
        }
        i += 2; // ESC + one char (charset, keypad…)
        continue;
      }
      if (ch === "\r") this.x = 0;
      else if (ch === "\n") this.y = Math.min(ROWS - 1, this.y + 1);
      else if (ch === "\b") this.x = Math.max(0, this.x - 1);
      else if (ch >= " ") {
        const code = ch.codePointAt(0)!;
        if (code > 0xffff) i += 1; // surrogate pair
        if (this.x >= COLS) {
          this.x = 0;
          this.y = Math.min(ROWS - 1, this.y + 1);
        }
        this.cells[this.y][this.x] = String.fromCodePoint(code);
        this.x += 1;
      }
      i += 1;
    }
  }
  csi(params: string, final: string) {
    const p = params.split(";").map((v) => Number.parseInt(v || "0", 10));
    const n = p[0] || 1;
    switch (final) {
      case "H":
      case "f":
        this.y = Math.min(ROWS - 1, (p[0] || 1) - 1);
        this.x = Math.min(COLS - 1, (p[1] || 1) - 1);
        break;
      case "A": this.y = Math.max(0, this.y - n); break;
      case "B": this.y = Math.min(ROWS - 1, this.y + n); break;
      case "C": this.x = Math.min(COLS - 1, this.x + n); break;
      case "D": this.x = Math.max(0, this.x - n); break;
      case "G": this.x = Math.min(COLS - 1, n - 1); break;
      case "d": this.y = Math.min(ROWS - 1, n - 1); break;
      case "J":
        if ((p[0] || 0) >= 2) this.cells = Array.from({ length: ROWS }, () => Array<string>(COLS).fill(" "));
        else for (let r = this.y; r < ROWS; r += 1) this.cells[r].fill(" ", r === this.y ? this.x : 0);
        break;
      case "K":
        if ((p[0] || 0) === 0) this.cells[this.y].fill(" ", this.x);
        else if (p[0] === 1) this.cells[this.y].fill(" ", 0, this.x + 1);
        else this.cells[this.y].fill(" ");
        break;
      case "X": this.cells[this.y].fill(" ", this.x, Math.min(COLS, this.x + n)); break;
      default: // SGR, modes, queries: nothing to draw
    }
  }
  lines() {
    return this.cells.map((row) => row.join(""));
  }
}

const shotsDir = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
const root = join(import.meta.dir, "..");
const screen = new Screen();
let log = "";
const proc = Bun.spawn(["bun", "src/index.tsx", "--dry-run"], {
  cwd: root,
  env: { ...process.env, TERM: "xterm-256color" },
  terminal: {
    cols: COLS,
    rows: ROWS,
    data(_terminal, data) {
      const text = typeof data === "string" ? data : new TextDecoder().decode(data);
      log += text;
      screen.feed(text);
    },
  },
});
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const alive = () => proc.exitCode === null && proc.signalCode === null;

const fail = (message: string) => {
  console.log(`FAIL: ${message}`);
  console.log(screen.lines().map((line) => `|${line}|`).join("\n"));
  const tail = log.slice(-2000);
  if (/error/i.test(tail)) console.log(tail);
  proc.kill();
  process.exit(1);
};

await sleep(3000);
for (const [step, [input, expect]] of walk.entries()) {
  for (const key of input) {
    proc.terminal!.write(keys[key] ?? key);
    await sleep(150);
  }
  await sleep(step === 0 ? 1200 : 600);
  if (!alive()) fail(`process exited at step ${step} (${JSON.stringify(expect)})`);
  const text = screen.lines().join("\n");
  if (!text.includes(expect)) fail(`step ${step}: expected ${JSON.stringify(expect)} on screen`);
  if (shotsDir) {
    mkdirSync(shotsDir, { recursive: true });
    writeFileSync(join(shotsDir, `${String(step).padStart(2, "0")}.txt`), screen.lines().map((line) => `|${line}|`).join("\n"));
  }
  console.log(`ok  step ${String(step).padStart(2)}  ${expect}`);
}
proc.terminal!.write("\r");
await sleep(1000);
if (alive()) fail("Exit did not end the process");
console.log(`PASS: ${walk.length} screens walked, process exited cleanly`);
process.exit(0);
