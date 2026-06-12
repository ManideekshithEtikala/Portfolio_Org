import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error caught by ErrorBoundary:", error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '24px',
          background: '#1a0000',
          color: '#ffdddd',
          fontFamily: 'monospace',
          minHeight: '100vh',
          boxSizing: 'border-box',
          overflow: 'auto',
          border: '4px solid #ff3333',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999999
        }}>
          <h1 style={{ color: '#ff5555', margin: '0 0 16px 0', fontSize: '24px' }}>
            ⚠️ Application Runtime Error Detected
          </h1>
          <p style={{ fontWeight: 'bold', margin: '0 0 8px 0', fontSize: '16px' }}>
            {this.state.error && this.state.error.toString()}
          </p>
          {this.state.errorInfo && (
            <details open style={{ margin: '16px 0' }}>
              <summary style={{ cursor: 'pointer', color: '#ffaa66' }}>Component Stack Trace</summary>
              <pre style={{
                background: '#000000',
                padding: '12px',
                borderRadius: '4px',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                marginTop: '8px',
                fontSize: '12px',
                lineHeight: '1.5',
                color: '#aaa'
              }}>
                {this.state.errorInfo.componentStack}
              </pre>
            </details>
          )}
          {this.state.error && this.state.error.stack && (
            <details open style={{ margin: '16px 0' }}>
              <summary style={{ cursor: 'pointer', color: '#ffaa66' }}>Error Stack</summary>
              <pre style={{
                background: '#000000',
                padding: '12px',
                borderRadius: '4px',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                marginTop: '8px',
                fontSize: '12px',
                lineHeight: '1.5',
                color: '#aaa'
              }}>
                {this.state.error.stack}
              </pre>
            </details>
          )}
          <button
            onClick={() => window.location.reload()}
            style={{
              background: '#ff3333',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              cursor: 'pointer',
              borderRadius: '4px',
              fontSize: '14px',
              fontWeight: 'bold',
              marginTop: '16px'
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
