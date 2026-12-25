import { readFile, writeFile } from 'node:fs/promises';
import { render } from '../.prerender/entry-server.js';
const pathname = new URL('../dist/index.html', import.meta.url);
const html = await readFile(pathname,'utf8');
if (!html.includes('<div id="root"></div>')) throw new Error('Root placeholder missing from build output');
await writeFile(pathname,html.replace('<div id="root"></div>',`<div id="root">${render()}</div>`));
