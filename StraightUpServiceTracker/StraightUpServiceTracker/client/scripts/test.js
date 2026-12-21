// Starts Vitest. On Windows, Vitest breaks if the terminal's path begins with a
// lowercase drive letter ("c:\..." as VS Code often uses), so make it uppercase first.
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const root = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
process.chdir(root);
const vitest = path.join(root, 'node_modules', 'vitest', 'vitest.mjs');
process.argv[1] = vitest;
await import(pathToFileURL(vitest).href);
