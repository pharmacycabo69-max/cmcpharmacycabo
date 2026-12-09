import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const EXT = ["", ".ts", ".tsx", ".json", "/index.ts"];
export async function resolve(spec, ctx, next) {
  let s = spec;
  if (s === "next/server") return next("next/server.js", ctx); // Next has no ESM exports map for it
  if (s.startsWith("@/")) s = ROOT + s.slice(2);
  if (s !== spec || (s.startsWith(".") && ctx.parentURL?.includes(ROOT) && !/\.[cm]?[jt]sx?$|\.json$/.test(s))) {
    const base = s.startsWith(".") ? fileURLToPath(new URL(s, ctx.parentURL)) : s;
    for (const e of EXT) if (existsSync(base + e) && !base.endsWith("/") ) {
      const url = pathToFileURL(base + e).href;
      return { url, format: e === ".json" || base.endsWith(".json") ? "json" : undefined, importAttributes: (e === ".json" || base.endsWith(".json")) ? { type: "json" } : {}, shortCircuit: true };
    }
  }
  if (s.endsWith(".json")) return next(s, { ...ctx, importAttributes: { type: "json" } });
  return next(s, ctx);
}
