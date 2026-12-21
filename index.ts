// rudef - duration text for measured quantities, in TypeScript
import { readFileSync } from "node:fs";

const NAME = "rudef";
const NOUN = "quantity";

export function splitUnits(text: string): string[] {
  return text.split("\n").map((line) => line.trim()).filter((line) => line !== "");
}

const DURATION_UNITS = new Set([
  "ms", "s", "sec", "secs", "second", "seconds", "m", "min", "mins", "minute", "minutes",
  "h", "hr", "hrs", "hour", "hours", "d", "day", "days", "w", "week", "weeks",
]);

export function checkDurationText(unit: string, n: number, units: string[]): string | null {
  const text = unit.trim();
  if (!/^(?:\d+(?:\.\d+)?\s*[a-zA-Z]+\s*)+$/.test(text)) return `'${text}' is not a duration like 1h30m or 90 minutes`;
  for (const m of text.matchAll(/(\d+(?:\.\d+)?)\s*([a-zA-Z]+)/g)) {
    if (!DURATION_UNITS.has(m[2].toLowerCase())) return `unknown duration unit '${m[2]}'`;
  }
  return null;
}

export const RULES: [string, (unit: string, n: number, units: string[]) => string | null][] = [
  ["duration_text", checkDurationText],
];

const USAGE = "usage: rudef [options] <file | ->";

function readSource(path: string): string {
  return readFileSync(path === "-" ? 0 : path, "utf8");
}

export function run(args: string[]): number {
  const paths: string[] = [];
  for (const arg of args) {
    if (arg.startsWith("-") && arg !== "-") {
      console.error(`${NAME}: unknown option ${arg}`);
      return 2;
    }
    paths.push(arg);
  }
  if (paths.length !== 1) {
    console.error(USAGE);
    return 2;
  }
  let text: string;
  try {
    text = readSource(paths[0]);
  } catch (exc) {
    console.error(`${NAME}: cannot read ${paths[0]}: ${(exc as Error).message}`);
    return 2;
  }
  const units = splitUnits(text);
  let found = 0;
  units.forEach((unit, n) => {
    for (const [, check] of RULES) {
      const message = check(unit, n, units);
      if (message) {
        found++;
        console.log(`${NAME} [note] ${NOUN} #${n + 1}: ${message}`);
      }
    }
  });
  return found ? 1 : 0;
}

if (/[\\/]index\.ts$/.test(process.argv[1] ?? "")) {
  process.exitCode = run(process.argv.slice(2));
}
