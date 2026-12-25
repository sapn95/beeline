import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// This repository is public, and a fixture copied from a real page brings real
// identifiers with it: the address of an account in a deep link, the ids of
// somebody's enterprise applications in a launcher URL. So every text file is
// read, and the two shapes pass only when they are visibly made up.
//
// An allowlist on purpose. A list of the names that must not appear would be
// that very list, published, and it would know nothing of the next one.

const ROOT = fileURLToPath(new URL('..', import.meta.url));
// Pictures hold no text to read, and nothing in the lockfile was written here.
const NOT_READ = /\.(png|ico|jpe?g|gif|webp)$|^package-lock\.json$/i;

// What git tracks is what gets published. A note or a worktree that lies beside
// the code is not, and must not turn the suite red.
const files = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' })
  .split('\0')
  .filter((name) => name && !NOT_READ.test(name) && existsSync(join(ROOT, name)))
  .map((name) => ({
    name,
    // An address inside a URL is often written with %40, which would hide it.
    lines: readFileSync(join(ROOT, name), 'utf8').replace(/%40/gi, '@').split('\n'),
  }));

const ADDRESS = /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/gi;
// Reserved for examples (RFC 2606), or GitHub's address that reaches nobody.
const NO_MAILBOX = /@((?:[a-z0-9-]+\.)*example\.(?:com|org|net)|users\.noreply\.github\.com)$/i;
// Shaped like an address without being one. Each is here for a reason.
const NOT_AN_ADDRESS = new Set([
  'beeline@sapn95.github.io', // the add-on's id in the Firefox manifest
  'git@github.com', // the clone address in the README
  'a@b.ch', // the example in a comment of src/lib/importer.js
]);

const GUID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
// A made-up id says so itself: its first block is one digit, eight times.
const MADE_UP = /^([0-9a-f])\1{7}-/i;

// Says where, never what. The log of a red run is public too, and it stays when
// the commit that caused it is gone.
function offenders(pattern, allowed) {
  const found = [];
  for (const { name, lines } of files) {
    lines.forEach((line, i) => {
      for (const hit of line.match(pattern) ?? []) {
        if (!allowed(hit)) found.push(`${name}:${i + 1}`);
      }
    });
  }
  return found;
}

describe('no real data in the public tree', () => {
  it('reads the published text files', () => {
    const names = files.map((f) => f.name);
    expect(names.length).toBeGreaterThan(40);
    // One from each place a fixture or a staged page lives, and one whose name
    // has no ending.
    expect(names).toContain('tests/importer.test.js');
    expect(names).toContain('docs/store/screenshot.html');
    expect(names).toContain('.github/workflows/release.yml');
    expect(names).toContain('LICENSE');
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
