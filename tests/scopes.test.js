import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG_FILES, SCOPES } from '../src/lib/dataScopes.js';
import fs from 'node:fs';

describe('dataScopes', () => {
  it('every scope references known config keys', () => {
    for (const [scope, keys] of Object.entries(SCOPES)) {
      for (const k of keys) assert.ok(CONFIG_FILES[k], `scope ${scope} references unknown key ${k}`);
    }
  });

  it('every registry key derives to its manifest stem (cache-busting contract)', () => {
    const manifest = JSON.parse(fs.readFileSync(new URL('../public/data/manifest.json', import.meta.url)));
    const missing = [];
    for (const [key, file] of Object.entries(CONFIG_FILES)) {
      const stem = file.replace(/^cfg_/, '').replace(/\.json$/, '');
      if (!manifest.files?.[stem]) missing.push(`${key} -> ${stem}`);
    }
    assert.deepEqual(missing, [], `registry keys missing from manifest: ${missing.join(', ')}`);
  });

  it('every shipped cfg file is reachable from at least one scope', () => {
    const referencedFiles = new Set(Object.values(CONFIG_FILES));
    const rootFiles = fs.readdirSync(new URL('../', import.meta.url)).filter((f) => f.startsWith('cfg_') && f.endsWith('.json'));
    const excluded = new Set(['cfg_battle_setting.json', 'cfg_battle_shade.json', 'cfg_filter.json', 'cfg_system.json', 'cfg_figure.json']);
    const unreferenced = rootFiles.filter((f) => !referencedFiles.has(f) && !excluded.has(f));
    assert.deepEqual(unreferenced, [], `unreferenced configs: ${unreferenced.join(', ')}`);
  });
});
