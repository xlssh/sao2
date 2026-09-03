import React from 'react';
import { useGameData, useScope } from '../hooks/useGameData';
import { LoadingSkeleton, ScopeError } from './ErrorBoundary';

/** Gate a route behind its lazy data scope. Core is preloaded; others fetch on demand. */
export default function ScopeGate({ scope, children, label }) {
  const { ensureScope } = useGameData();
  const { ready, status, error } = useScope(scope);
  if (status === 'error' || error) {
    return <ScopeError message={error || `Scope "${scope}" failed`} onRetry={() => ensureScope(scope)} />;
  }
  if (!ready) return <LoadingSkeleton label={label || `Syncing ${scope} records…`} />;
  return <>{children}</>;
}
