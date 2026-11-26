import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class AdminErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred in the admin workspace.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AdminErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#091224] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white text-[#101C34] p-8 rounded-lg shadow-xl space-y-5">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertTriangle size={22} />
              <h1 className="text-lg font-semibold">Workspace Error</h1>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Something went wrong while rendering the Expath Management Portal. Your stored
              data in Firestore is safe.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#101C34] text-white rounded-md hover:bg-[#1B2B4B] transition-colors cursor-pointer"
            >
              <RefreshCw size={15} />
              <span>Reload Workspace</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
