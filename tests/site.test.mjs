import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'parse5';
import config from '../astro.config.mjs';

const origin = new URL(config.site);
const files = new Set(readdirSync('dist', { recursive: true }).map(name => name.replaceAll('\\', '/')));
const pages = new Map();

function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
  if (node.content) yield* elements(node.content);
}

for (const file of files) {
  if (!file.endsWith('.html')) continue;
  const path = config.base + file.replace(/index\.html$/, '');
  const html = readFileSync('dist/' + file, 'utf8');
  const ids = new Set();
  const links = [];
  for (const el of elements(parse(html))) {
    const attrs = Object.fromEntries(el.attrs.map(a => [a.name, a.value]));
    if (attrs.id) {
      assert(!ids.has(attrs.id), path + ' duplicate ID ' + attrs.id);
      ids.add(attrs.id);
    }
    const { href, src, srcset } = attrs;
    if (href && el.tagName !== 'link') links.push(href);
    if (el.tagName === 'link' && attrs.rel !== 'canonical') links.push(href);
    if (src) links.push(src);
    if (srcset && !srcset.startsWith('data:')) links.push(...srcset.split(',').map(s => s.trim().split(/\s+/)[0]));
    if (attrs['data-bs-target']) links.push(attrs['data-bs-target']);
    if (attrs['data-scrollto']) links.push(attrs['data-scrollto']);
    if (el.tagName === 'form') assert.equal(attrs.method, 'dialog', path + ' unexpected form submission');
    if (['script', 'img', 'iframe'].includes(el.tagName) && src) {
      assert(src.startsWith(config.base), path + ' external asset ' + src);
    }
    if (el.tagName === 'script' && attrs.type === 'application/ld+json') JSON.parse(el.childNodes[0].value);
  }
  pages.set(path, { html, links, ids });
}

test('published pages include all migrated routes and the custom 404', () => {
  const sources = readdirSync('src/pages', { recursive: true }).filter(file => file.endsWith('.astro'));
  assert(sources.length >= 67);
  for (const source of sources) {
    const route = source === '404.astro' ? '404.html' : source.replaceAll('\\', '/').replace(/(index)?\.astro$/, '');
    assert(pages.has(config.base + route + (route && route !== '404.html' ? '/' : '')), source);
  }
});

test('every page has one primary heading and every dialog or panel has a valid label', () => {
  for (const [path, { html, ids }] of pages) {
    if (!path.endsWith('/404.html')) assert.equal(html.match(/<h1\b/g)?.length, 1, path);
    for (const [, labels] of html.matchAll(/aria-labelledby="([^"]+)"/g)) {
      for (const label of labels.split(/\s+/)) assert(ids.has(label), path + ' → ' + label);
    }
  }
});

test('links, fragments, controls, images and icons resolve within the project base', () => {
  const failures = new Set();
  const sprite = readFileSync('dist/img/svg/sprite.svg', 'utf8');
  for (const [path, { links }] of pages) {
    for (const link of links) {
      const url = new URL(link, new URL(path, origin));
      assert(!['bublacom.cz', 'www.bublacom.cz'].includes(url.hostname), path + ' points to original site ' + link);
      if (url.origin !== origin.origin) continue;
      const target = pages.get(url.pathname);
      const file = decodeURIComponent(url.pathname.slice(config.base.length));
      const id = decodeURIComponent(url.hash.slice(1));
      if (!url.pathname.startsWith(config.base) ||
          !(target || files.has(file)) ||
          (target && id && !target.ids.has(id)) ||
          (file === 'img/svg/sprite.svg' && id && !sprite.includes('id="' + id + '"'))) {
        failures.add(path + ' → ' + link);
      }
    }
  }
  assert.deepEqual([...failures], []);
});

test('no legacy form tokens, tracking scripts or CMS endpoints', () => {
  for (const [path, { html }] of pages) {
    assert.doesNotMatch(html, /encrypted-data|\[_token\]|turnstileToken|data-sitekey|cache-buster-|smartsuppchat|googletagmanager|realisation-type-contact-form\?/, path);
  }
});
