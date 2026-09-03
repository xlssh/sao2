import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG_FILES, SCOPES, ROUTE_SCOPES, FILE_ROUTES } from '../src/lib/dataScopes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VIEWS = path.resolve(__dirname, '../src/views');

// Keys that are always available: core preload + provider metadata.
const GLOBAL_KEYS = new Set([
  ...SCOPES.core,
  'loading', 'progress', 'error', 'manifest', 'loadedScopes',
  'scopeStatus', 'ensureScope', 'retry',
]);

function usedKeys(source) {
  const keys = new Set();
  const re = /const\s*\{([^}]*)\}\s*=\s*useGameData\(\)/g;
  let m;
  while ((m = re.exec(source)) !== null) {
    for (const part of m[1].split(',')) {
      const k = part.trim().split(/[:=\s]/)[0];
      if (k) keys.add(k);
    }
  }
  return keys;
}

describe('scope coverage (route renders only keys in its scope)', () => {
  it('every ROUTE_SCOPES value names a real scope', () => {
    for (const [route, scope] of Object.entries(ROUTE_SCOPES)) {
      assert.ok(SCOPES[scope], `route ${route} -> unknown scope ${scope}`);
    }
  });

  it('every FILE_ROUTES entry references known routes and existing files', () => {
    for (const [file, routes] of Object.entries(FILE_ROUTES)) {
      assert.ok(fs.existsSync(path.join(VIEWS, file)), `missing view file ${file}`);
      for (const r of routes) assert.ok(ROUTE_SCOPES[r], `${file} -> unknown route ${r}`);
    }
  });

  it('no view reads keys outside its routes’ scopes', () => {
    const failures = [];
    for (const [file, routes] of Object.entries(FILE_ROUTES)) {
      const source = fs.readFileSync(path.join(VIEWS, file), 'utf8');
      const allowed = new Set(GLOBAL_KEYS);
      for (const r of routes) {
        for (const k of SCOPES[ROUTE_SCOPES[r]] || []) allowed.add(k);
      }
      for (const k of usedKeys(source)) {
        if (!CONFIG_FILES[k]) continue; // provider metadata, checked via GLOBAL_KEYS
        if (!allowed.has(k)) failures.push(`${file} reads "${k}" (routes ${routes.join(', ')})`);
      }
      // Unknown identifiers (typos) that look like data keys:
      for (const k of usedKeys(source)) {
        if (!CONFIG_FILES[k] && !GLOBAL_KEYS.has(k)) failures.push(`${file} reads unknown key "${k}"`);
      }
    }
    assert.deepEqual(failures, [], `out-of-scope reads:\n${failures.join('\n')}`);
  });
});
