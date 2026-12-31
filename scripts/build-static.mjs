import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(root, 'dist');
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
const version = pkg.version;

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

for (const entry of ['src', 'IMAGE_PROMPTS.md', 'STORY_SOURCES.md']) {
  await cp(join(root, entry), join(dist, entry), { recursive: true });
}

const sourceIndex = await readFile(join(root, 'index.html'), 'utf8');
const index = sourceIndex.replace(/\?v=\d+\.\d+\.\d+/g, `?v=${version}`);
await writeFile(join(dist, 'index.html'), index);
await writeFile(join(dist, '404.html'), index);
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: https://zhukaiquan.github.io/All-Men-Are-Brothers/sitemap.xml\n`);
await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://zhukaiquan.github.io/All-Men-Are-Brothers/</loc></url></sitemap>\n`);

console.log(`Built static site v${version} in ${dist}`);
