import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// This repository is public, and a fixture copied from a real page brings real
// identifiers with it: the address of an account in a deep link, the ids of
// somebody's enterprise applications in a launcher URL. Both got in that way
// once. So every text file is read, and the two shapes pass only when they are
// visibly made up.
//
// An allowlist on purpose. A list of the names that must not appear would be
// that very list, published, and it would know nothing of the next one.

const ROOT = fileURLToPath(new URL('..', import.meta.url));
// Not part of what is published: the tools' own directories and build output.
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'dist-firefox', 'coverage']);
// Generated, and nothing in it was written here.
const SKIP_FILES = new Set(['package-lock.json']);
const TEXT = /\.(js|mjs|json|jsonc|md|html|css|yml|yaml|sh|txt)$/;

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (TEXT.test(entry) && !SKIP_FILES.has(entry)) out.push(p);
  }
  return out;
}

const files = walk(ROOT).map((f) => ({
  name: relative(ROOT, f),
  // An address inside a URL is often written with %40, which would hide it.
  content: readFileSync(f, 'utf8').replace(/%40/gi, '@'),
}));

const ADDRESS = /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/gi;
// Reserved for examples (RFC 2606), or GitHub's address that reaches nobody.
const NO_MAILBOX = /@((?:[a-z0-9-]+\.)*example\.(?:com|org|net)|users\.noreply\.github\.com)$/i;
// Shaped like an address without being one. Each is here for a reason.
const NOT_AN_ADDRESS = new Set([
  'beeline@sapn95.github.io', // the add-on's id in the Firefox manifest
  'git@github.com', // the clone address in the README
]);

const GUID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
// A made-up id says so itself: its first block is one digit, eight times.
const MADE_UP = /^([0-9a-f])\1{7}-/i;

function offenders(pattern, allowed) {
  const found = [];
  for (const { name, content } of files) {
    for (const hit of content.match(pattern) ?? []) {
      if (!allowed(hit)) found.push(`${name}: ${hit}`);
    }
  }
  return found;
}

describe('no real data in the public tree', () => {
  it('reads the published text files', () => {
    const names = files.map((f) => f.name.split('\\').join('/'));
    expect(names.length).toBeGreaterThan(40);
    // One from each place a fixture or a staged page lives.
    expect(names).toContain('tests/importer.test.js');
    expect(names).toContain('docs/store/screenshot.html');
    expect(names).toContain('.github/workflows/release.yml');
  });

  it('holds no e-mail address that could be somebody’s', () => {
    const real = offenders(
      ADDRESS,
      (address) => NO_MAILBOX.test(address) || NOT_AN_ADDRESS.has(address.toLowerCase()),
    );
    expect(real).toEqual([]);
  });

  it('holds no GUID that could be a real tenant or application', () => {
    expect(offenders(GUID, (guid) => MADE_UP.test(guid))).toEqual([]);
  });

  it('tells a real shape from a made-up one', () => {
    // Built from parts, so that this file passes its own reading.
    const address = ['first.last', 'mail.invalid'].join('@');
    expect(address.match(ADDRESS)).toEqual([address]);
    expect(NO_MAILBOX.test(address)).toBe(false);
    expect(NO_MAILBOX.test(['me', 'example.com'].join('@'))).toBe(true);
    expect(NO_MAILBOX.test(['me', 'notexample.com'].join('@'))).toBe(false);

    const guid = ['3b9d2c1e', '5a4f', '4b6c', '8d7e', '9f0a1b2c3d4e'].join('-');
    expect(guid.match(GUID)).toEqual([guid]);
    expect(MADE_UP.test(guid)).toBe(false);
    expect(MADE_UP.test('00000000-0000-4000-8000-000000000001')).toBe(true);
  });
});
