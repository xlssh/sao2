import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('Route error:', error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="p-6 bg-red-950/30 border border-sao-red rounded max-w-2xl" role="alert">
          <h2 className="text-sm font-bold text-sao-red uppercase">Module failed to render</h2>
          <p className="text-xs font-mono text-slate-400 mt-2 break-words">{String(this.state.error?.message || this.state.error)}</p>
          <button
            onClick={() => { this.setState({ error: null }); this.props.onReset?.(); }}
            className="mt-4 px-4 py-1.5 bg-sao-red/20 border border-sao-red text-sao-red text-xs font-bold rounded hover:bg-sao-red/30"
          >
            Retry module
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function LoadingSkeleton({ label = 'Syncing records…' }) {
  return (
    <div className="flex flex-col items-center justify-center h-48 gap-3" aria-busy="true" aria-live="polite">
      <div className="h-5 w-5 rounded-full border-2 border-sao-blue border-t-transparent animate-spin" />
      <p className="text-xs font-mono text-slate-400 animate-pulse">{label}</p>
    </div>
  );
}

export function ScopeError({ message, onRetry }) {
  return (
    <div className="p-6 bg-red-950/30 border border-sao-red rounded max-w-2xl" role="alert">
      <h2 className="text-sm font-bold text-sao-red uppercase">Data link interrupted</h2>
      <p className="text-xs font-mono text-slate-400 mt-2 break-words">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-4 py-1.5 bg-sao-blue/10 border border-sao-blue/50 text-sao-blue text-xs font-bold rounded hover:bg-sao-blue/20"
        >
          Retry sync
        </button>
      )}
    </div>
  );
}
