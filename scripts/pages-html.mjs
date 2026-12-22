import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

// The Pages domain normally rewrites scripts and mailto links. Astro needs
// the same markup on the first load and in documents fetched by ClientRouter.
export async function preparePages({ dir }) {
  const output = fileURLToPath(dir);
  const files = await readdir(output, { recursive: true });
  for (const file of files.filter(name => name.endsWith('.html'))) {
    const path = join(output, file);
    const html = await readFile(path, 'utf8');
    const result = html
      .replaceAll('<script type="module"', '<script data-cfasync="false" type="module"')
      .replace('<body>', '<body><!--email_off-->')
      .replace('</body>', '<!--/email_off--></body>');
    await writeFile(path, result);
  }
}
