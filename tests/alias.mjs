// Test-only loader: resolves the "@/..." alias (tsconfig paths) and JSON imports for `node --test`.
import { register } from "node:module";
register(new URL("./alias-hooks.mjs", import.meta.url));
