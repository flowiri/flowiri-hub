// Copies Excalidraw's stylesheet (and the UI font it references) into public/
// so the CMS drawing editor can load it. The Tina config bundler cannot import
// this CSS directly (the package only exposes it under dev/prod conditions).
// Drawing fonts are still loaded from Excalidraw's default CDN.
import { cpSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const dist = dirname(createRequire(import.meta.url).resolve('@excalidraw/excalidraw'));
const dest = 'public/admin-vendor/excalidraw';

rmSync(dest, { recursive: true, force: true });
cpSync(join(dist, 'index.css'), join(dest, 'index.css'));
cpSync(join(dist, 'fonts/Assistant'), join(dest, 'fonts/Assistant'), { recursive: true });
