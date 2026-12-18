import { Component, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface BoundaryState {
  hasError: boolean;
}

class RootErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F2F1ED] p-6 text-center text-[#111111]">
          <div className="max-w-sm border border-[#111111]/15 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium">Juan Pablo Alonso — Portfolio</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-medium text-white cursor-pointer"
            >
              Reload / Recargar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <RootErrorBoundary>
    <App />
  </RootErrorBoundary>
);
