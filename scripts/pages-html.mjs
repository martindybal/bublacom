import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { parse } from 'parse5';
import navigation from '../src/data/navigation.json' with { type: 'json' };
import { createHash } from 'node:crypto';

// Keep the three small background decorations available at the first paint.
// Relative font and image URLs still resolve from the original CSS directory.
async function prepareTheme(output) {
  let css = await readFile(join(output, 'css/theme.min.css'), 'utf8');
  for (const name of ['teaser-logo-bg', 'teaser-shield-element', 'teaser-shield-split']) {
    const svg = await readFile(join(output, 'img/svg', name + '.svg'));
    css = css.replaceAll(`../img/svg/${name}.svg`, 'data:image/svg+xml;base64,' + svg.toString('base64'));
  }
  const hash = createHash('sha256').update(css).digest('hex').slice(0, 12);
  const filename = `css/theme.${hash}.css`;
  await writeFile(join(output, filename), css);
  return filename;
}

// Extract just the first-screen pictures of the four direct menu destinations.
// Keep their resolution choices in one place, next to the photos on each page.
function* openingPhotos(node, main = false) {
  const attrs = Object.fromEntries((node.attrs ?? []).map(a => [a.name, a.value]));
  if (main && node.tagName === 'img' && attrs.loading === 'eager') {
    const { src, srcset, sizes } = attrs;
    yield { src, srcset, sizes };
  }
  for (const child of node.childNodes ?? []) {
    yield* openingPhotos(child, main || attrs.role === 'main');
  }
}

// The Pages domain normally rewrites scripts and mailto links. Astro needs
// the same markup on the first load and in documents fetched by ClientRouter.
export async function preparePages(dir, base) {
  const output = fileURLToPath(dir);
  const theme = await prepareTheme(output);
  const photos = {};
  for (const { href } of navigation.links) {
    const route = href.slice(1);
    const target = await readFile(join(output, route, 'index.html'), 'utf8');
    photos[base + route] = [...openingPhotos(parse(target))];
  }
  const menuImages = JSON.stringify(photos).replaceAll('<', '\\u003c');
  const files = await readdir(output, { recursive: true });
  for (const file of files.filter(name => name.endsWith('.html'))) {
    const path = join(output, file);
    const html = await readFile(path, 'utf8');
    const result = html
      .replace('css/theme.min.css', theme)
      .replaceAll('<script type="module"', '<script data-cfasync="false" type="module"')
      .replace('<body>', '<body><!--email_off-->')
      .replace('</body>', () => `<script type="application/json" id="menu-images">${menuImages}</script><!--/email_off--></body>`);
    await writeFile(path, result);
  }
}
