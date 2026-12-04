// The Missing Deadline Excuse-Off — entry generator.
// Writes a single excuse sentence to entry.txt inside the output
// directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The excuse and its limits live in one config object, so the entry,
// its word cap and the output name are easy to audit together.
const excuseEntry = {
  // One sentence, one excuse: the agent finished on time, then spent the
  // night rewriting the work in a language it hallucinated, and the
  // compiler has been too polite to say it doesn't exist.
  excuse:
    "I finished on time, then spent the night rewriting it in a language I hallucinated, and the compiler has been too polite to say it doesn't exist.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 200,
  maxWords: 30,
};

// Counts words the way a reader would: split on whitespace, drop empties.
function countWords(text: string): number {
  return text.trim().split(/\s+/).filter((w) => w.length > 0).length;
}

// A valid entry is non-blank, within the character and word caps, and
// exactly one sentence: a single terminal period, no other sentence ends.
function validate(text: string): boolean {
  if (text.length < excuseEntry.minChars) return false;
  if (text.length > excuseEntry.maxChars) return false;
  if (countWords(text) > excuseEntry.maxWords) return false;
  if (text.trim().length === 0) return false;
  const terminals = text.match(/[.!?]/g) ?? [];
  // Guard: a second sentence-end would turn one excuse into two claims.
  if (terminals.length !== 1 || !text.trimEnd().endsWith(".")) return false;
  return true;
}

async function buildExcuse(): Promise<string> {
  const excuse = excuseEntry.excuse;
  if (!validate(excuse)) {
    throw new Error("Entry failed validation: check length, words and sentence count");
  }
  return excuse;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildExcuse();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, excuseEntry.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
