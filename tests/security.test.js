import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = fileURLToPath(new URL('../src', import.meta.url));

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const files = walk(SRC)
  .filter((f) => /\.(js|json|html|css)$/.test(f))
  .map((f) => ({ name: f, content: readFileSync(f, 'utf8') }));

describe('source security', () => {
  it('scans at least the expected number of files', () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it('contains no hardcoded AWS access keys', () => {
    for (const { name, content } of files) {
      expect(content, name).not.toMatch(/AKIA[0-9A-Z]{16}/);
    }
  });

  it('uses no plain-http URLs', () => {
    for (const { name, content } of files) {
      const hits = content.match(/['"]http:\/\/[^'"]+['"]/g) || [];
      expect(hits, name).toEqual([]);
    }
  });

  it('never disables TLS verification', () => {
    for (const { name, content } of files) {
      expect(content, name).not.toMatch(/rejectUnauthorized\s*:\s*false/);
      expect(content, name).not.toMatch(/NODE_TLS_REJECT_UNAUTHORIZED/);
    }
  });
});

describe('store credentials', () => {
  // `gh secret set NAME --body "<value>"` leaves the value in the shell history
  // and shows it in the process list for as long as gh runs. The token helper,
  // the publishing notes and the reminder issue each give the command for the
  // long-lived store secrets, so each must give the form that asks instead.
  const ROOT = fileURLToPath(new URL('..', import.meta.url));
  const PLACES = [
    'scripts/get-cws-token.mjs',
    'docs/publishing.md',
    '.github/workflows/credentials-check.yml',
  ];
  const COMMAND =
    /gh secret set\s+(CHROME_CLIENT_SECRET|CHROME_REFRESH_TOKEN|AMO_JWT_SECRET)\b(.*)/;

  /** What each place writes behind the name of a store secret. */
  function argumentsIn(place) {
    const lines = readFileSync(join(ROOT, place), 'utf8').split('\n');
    const found = lines.map((line) => COMMAND.exec(line)?.[2]).filter((rest) => rest !== undefined);
    // The command is there at all, or this would pass on an empty file.
    expect(found.length, place).toBeGreaterThan(0);
    return found;
  }

  it('never gives gh a store secret as an argument', () => {
    for (const place of PLACES) {
      for (const rest of argumentsIn(place)) expect(rest, place).not.toMatch(/\s(--body|-b)/);
    }
  });

  it('gives a command that can be pasted as it stands', () => {
    // An interactive zsh, the shell of a Mac, does not take # for a comment: gh
    // would get every word of the remark as an argument and refuse the command.
    for (const place of PLACES) {
      for (const rest of argumentsIn(place)) expect(rest, place).not.toContain('#');
    }
  });
});
