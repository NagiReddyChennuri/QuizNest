import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let displayMsg = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(displayMsg);
      if (parsed && typeof parsed.error === 'string') {
        displayMsg = parsed.error;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: displayMsg };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F3EC] dark:bg-[#121110] p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-8 text-center shadow-sm">
            <h2 className="font-display text-2xl font-bold text-[#141414] dark:text-[#F5F2EC] mb-2">
              Something went sideways
            </h2>
            <p className="text-sm text-[#666159] dark:text-[#A8A298] mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-6 py-3 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload QuizNest
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
