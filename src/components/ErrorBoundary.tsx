import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: ''
  };

  constructor(props: Props) {
    super(props);
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let displayMessage = "A apărut o eroare neașteptată.";
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed.error && parsed.error.includes("Missing or insufficient permissions")) {
          displayMessage = "Nu aveți permisiunea de a accesa sau modifica aceste date.";
        } else if (parsed.error) {
          displayMessage = parsed.error;
        }
      } catch (e) {
        displayMessage = this.state.errorMessage;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="bg-white p-8 rounded-xl shadow-md max-w-md w-full text-center">
            <h2 className="text-2xl font-bold text-red-600 mb-4">Oops!</h2>
            <p className="text-gray-700 mb-6">{displayMessage}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Reîncarcă pagina
            </button>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}
