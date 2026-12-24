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
  const SECRET_ON_THE_COMMAND_LINE =
    /gh secret set\s+(CHROME_CLIENT_SECRET|CHROME_REFRESH_TOKEN|AMO_JWT_SECRET)\b.*--body/;

  it('never puts a store secret on a command line', () => {
    for (const place of PLACES) {
      const text = readFileSync(join(ROOT, place), 'utf8');
      // The command is there at all, or this would pass on an empty file.
      expect(text, place).toContain('gh secret set CHROME_REFRESH_TOKEN');
      const lines = text.split('\n').filter((line) => SECRET_ON_THE_COMMAND_LINE.test(line));
      expect(lines, place).toEqual([]);
    }
  });
});
