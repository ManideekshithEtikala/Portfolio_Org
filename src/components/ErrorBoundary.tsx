import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="wrap section-space">
        <p className="eyebrow accent">MANIDEEKSHITH ETIKALA</p>
        <h1 style={{ marginTop: 24 }}>A small interruption.</h1>
        <p style={{ marginBlock: 24, color: 'var(--muted)' }}>The portfolio couldn’t load. You can reload the page or reach me directly.</p>
        <button className="button button-primary" onClick={() => window.location.reload()}>Reload portfolio</button>
        <p style={{ marginTop: 24 }}><a className="text-link" href="mailto:manideekshithwork@gmail.com">manideekshithwork@gmail.com</a></p>
      </main>
    );
  }
}
