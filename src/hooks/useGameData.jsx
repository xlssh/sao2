import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CONFIG_FILES, SCOPES } from '../lib/dataScopes';

const GameDataContext = createContext(null);

const EMPTY = Object.fromEntries(Object.keys(CONFIG_FILES).map((k) => [k, []]));

function baseUrl() {
  return import.meta.env.BASE_URL || '/';
}

// Manifest is always revalidated (tiny file) so the app notices fresh deploys.
// Data files are content-addressed via their manifest hash (?h=…), so even a
// stale cached index.html / old bundle can never show stale JSON: a changed
// file gets a new URL, an unchanged file keeps its cache-friendly URL.
async function fetchJson(file, { hash, noStore } = {}) {
  const url = `${baseUrl()}data/${file}${hash ? `?h=${hash}` : ''}`;
  const res = await fetch(url, noStore ? { cache: 'no-store' } : undefined);
  if (!res.ok) throw new Error(`${file} (HTTP ${res.status})`);
  return res.json();
}

// CONFIG_FILES key (camelCase) -> manifest files key (snake_case stem of filename).
export function manifestKeyFor(configKey) {
  const file = CONFIG_FILES[configKey];
  if (!file) return null;
  return file.replace(/^cfg_/, '').replace(/\.json$/, '');
}

export function GameDataProvider({ children }) {
  const [data, setData] = useState(EMPTY);
  const [loadedScopes, setLoadedScopes] = useState({});
  const [scopeStatus, setScopeStatus] = useState({}); // scope -> pending|loading|success|error
  const [fileStatus, setFileStatus] = useState({}); // key -> status
  const [manifest, setManifest] = useState(null);
  const [error, setError] = useState(null);
  const inFlight = useRef(new Map());
  const manifestRef = useRef(null);

  // Preload manifest + core scope (heroes/items/skills for search & cross-links).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const m = await fetchJson('manifest.json', { noStore: true }).catch(() => null);
        if (!cancelled && m) {
          manifestRef.current = m;
          setManifest(m);
        }
      } catch { /* manifest optional in dev */ }
      try {
        await ensureScope('core');
      } catch (e) {
        if (!cancelled) setError(e.message);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ensureScope = useCallback(async (scope) => {
    const keys = SCOPES[scope];
    if (!keys) throw new Error(`Unknown data scope: ${scope}`);
    if (loadedScopes[scope] === 'success') return;
    if (inFlight.current.has(scope)) return inFlight.current.get(scope);
    setScopeStatus((p) => ({ ...p, [scope]: 'loading' }));
    const p = (async () => {
      try {
        const missing = keys.filter((k) => {
          const cur = dataRef.current[k];
          return !cur || cur.length === 0;
        });
        // Fetch missing files individually so one failure doesn't kill all.
        const results = await Promise.allSettled(
          missing.map(async (key) => {
            setFileStatus((p) => ({ ...p, [key]: 'loading' }));
            const stem = manifestKeyFor(key);
            const hash = stem ? manifestRef.current?.files?.[stem]?.hash : null;
            const json = await fetchJson(CONFIG_FILES[key], { hash });
            setData((prev) => ({ ...prev, [key]: json }));
            setFileStatus((p) => ({ ...p, [key]: 'success' }));
            return key;
          })
        );
        const failed = results.filter((r) => r.status === 'rejected');
        if (failed.length > 0 && missing.length === keys.length) {
          // Only hard-fail if nothing in the scope loaded.
          throw new Error(failed.map((f) => f.reason?.message || 'fetch failed').join('; '));
        }
        setLoadedScopes((p) => ({ ...p, [scope]: 'success' }));
        setScopeStatus((p) => ({ ...p, [scope]: 'success' }));
      } catch (e) {
        setScopeStatus((p) => ({ ...p, [scope]: 'error' }));
        throw e;
      } finally {
        inFlight.current.delete(scope);
      }
    })();
    inFlight.current.set(scope, p);
    return p;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedScopes]);

  const dataRef = useRef(data);
  dataRef.current = data;

  const value = useMemo(() => {
    const loading = scopeStatus.core !== 'success';
    const progress = fileStatus;
    return {
      ...data,
      loading,
      progress,
      error,
      manifest,
      loadedScopes,
      scopeStatus,
      ensureScope,
      retry: () => {
        setError(null);
        setLoadedScopes({});
        return ensureScope('core');
      },
    };
  }, [data, fileStatus, error, manifest, loadedScopes, scopeStatus, ensureScope]);

  return <GameDataContext.Provider value={value}>{children}</GameDataContext.Provider>;
}

export function useGameData() {
  const ctx = useContext(GameDataContext);
  if (!ctx) throw new Error('useGameData must be used within a GameDataProvider');
  return ctx;
}

/** Load a scope on mount; returns {ready, status}. */
export function useScope(scope) {
  const { ensureScope, scopeStatus } = useGameData();
  const [err, setErr] = useState(null);
  useEffect(() => {
    let live = true;
    ensureScope(scope).catch((e) => { if (live) setErr(e.message); });
    return () => { live = false; };
  }, [scope, ensureScope]);
  return { ready: scopeStatus[scope] === 'success', status: scopeStatus[scope] || 'pending', error: err };
}
