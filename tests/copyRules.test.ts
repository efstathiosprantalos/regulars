import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** Spec 10: no user-facing string may mention these. Scans app/, components/ and emails/. */
const BANNED = [/\bAI\b/, /\bagents?\b/i, /\bbots?\b/i, /\bmodels?\b/i, /\balgorithms?\b/i, /\bClaude\b/i, /\bLLMs?\b/i, /smart match/i, /\bIA\b/, /inteligencia artificial/i, /\bagentes?\b/i, /\balgoritmos?\b/i, /\bmodelos?\b/i];

function files(dir: string): string[] {
  try {
    return readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? files(p) : /\.(tsx?|html|md)$/.test(p) ? [p] : [];
    });
  } catch {
    return [];
  }
}

/** Pull out string literals and JSX text, skipping comments and import paths. */
function userStrings(src: string): string[] {
  const noComments = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "");
  const noImports = noComments.replace(/^import .*$/gm, "");
  const out: string[] = [];
  for (const m of noImports.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`]*)`/g)) out.push(m[1] ?? m[2] ?? m[3] ?? "");
  for (const m of noImports.matchAll(/>([^<>{}]+)</g)) out.push(m[1]);
  return out;
}

describe("copy rules", () => {
  const all = [...["app", "components", "emails"].flatMap(files), "lib/landingCopy.ts"];
  it("scans some files", () => expect(all.length).toBeGreaterThan(10));
  for (const f of all) {
    it(`no banned words in ${f}`, () => {
      const hits = userStrings(readFileSync(f, "utf8")).filter((s) => BANNED.some((re) => re.test(s)));
      expect(hits).toEqual([]);
    });
  }
});
