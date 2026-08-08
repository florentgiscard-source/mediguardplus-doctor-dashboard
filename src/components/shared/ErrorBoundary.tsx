import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message?: string;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(err: Error): State {
    return { hasError: true, message: err.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="bg-white border border-red-200 rounded-xl p-8 max-w-md text-center shadow-lg">
            <div className="text-4xl mb-3">⚠️</div>
            <h1 className="text-lg font-semibold text-gray-800 mb-2">Une erreur est survenue</h1>
            <p className="text-sm text-gray-500 mb-4">{this.state.message || 'Erreur inattendue'}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-medical-700 text-white rounded-lg hover:bg-medical-800 text-sm"
            >
              Recharger
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
