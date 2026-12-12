// Runs automatically after `next build` (see "postbuild" in package.json).
//
// `output: "standalone"` in next.config.ts makes Next.js emit a minimal,
// self-contained server at .next/standalone/server.js with only its own
// traced node_modules. Per Next's own docs, that minimal server does NOT
// copy the public/ folder or .next/static/ automatically — those have to be
// placed into the standalone folder by hand after every build. This script
// does that copy, using Node's built-in fs.cpSync so it works the same way
// regardless of which OS/shell the build runs under (no reliance on a
// particular `cp` implementation being present or behaving the same way).
//
// Safe to run multiple times: it overwrites the previous copy each time.
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const standalone = join(root, ".next", "standalone");

if (!existsSync(standalone)) {
  console.error(
    "[postbuild] .next/standalone was not generated. Is `output: \"standalone\"` set in next.config.ts, and did `next build` finish successfully?",
  );
  process.exit(1);
}

const copies = [
  { from: join(root, "public"), to: join(standalone, "public") },
  { from: join(root, ".next", "static"), to: join(standalone, ".next", "static") },
];

for (const { from, to } of copies) {
  if (!existsSync(from)) {
    console.warn(`[postbuild] skipping missing source: ${from}`);
    continue;
  }
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  console.log(`[postbuild] copied ${from} -> ${to}`);
}

console.log("[postbuild] .next/standalone is ready to run (node server.js).");
