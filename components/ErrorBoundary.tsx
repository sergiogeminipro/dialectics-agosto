
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 text-center font-sans">
          <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-[1.5rem] flex items-center justify-center mb-6 shadow-sm">
            <span className="text-3xl">⚠️</span>
          </div>
          <h1 className="text-xl font-black text-slate-800 mb-2">¡Ups! Algo salió mal</h1>
          <p className="text-slate-500 text-sm max-w-xs mb-8">
            La aplicación encontró un error inesperado. Por favor, intenta recargar la página.
          </p>
          <div className="bg-slate-100 p-4 rounded-2xl text-left mb-8 w-full max-w-md overflow-auto max-h-40">
            <code className="text-[10px] text-slate-600 leading-relaxed font-mono">
              {this.state.error?.toString()}
            </code>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all"
          >
            Recargar Aplicación
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
