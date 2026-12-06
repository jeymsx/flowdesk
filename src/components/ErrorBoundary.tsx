import { Component, type ReactNode } from 'react';
import { Button, ErrorState } from './ui';

// Catches render errors. `inline` renders the compact widget fallback;
// otherwise a full-page fallback. Changing `resetKey` (e.g. the route
// pathname) clears the error so navigation recovers. React already reports
// the caught error to the console in development, so nothing is logged here.
interface ErrorBoundaryProps {
  children?: ReactNode;
  inline?: boolean;
  resetKey?: unknown;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) {
      if (this.props.inline) {
        return <ErrorState onRetry={this.reset} />;
      }

      return (
        <div role="alert" className="min-h-screen bg-app flex flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="w-11 h-11 rounded-2xl bg-surface-subtle flex items-center justify-center" aria-hidden="true">
            <svg className="w-5 h-5 text-fg-subtle" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-fg mb-1">Something went wrong</h2>
            <p className="text-xs text-fg-subtle">An unexpected error occurred. Try refreshing the page.</p>
          </div>
          <Button variant="soft" size="md" onClick={this.reset}>
            Try again
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
