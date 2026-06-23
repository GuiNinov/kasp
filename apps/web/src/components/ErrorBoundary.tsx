import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Catches render errors so a failure shows a recoverable message, not a blank screen. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error("Kasp render error:", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="crash">
          <p className="eyebrow">Something went wrong</p>
          <h2 className="crash__title">That move tripped us up.</h2>
          <p className="crash__msg">
            The view hit an unexpected error. Your progress is saved — try again, or go back to
            the openings.
          </p>
          <pre className="crash__detail">{this.state.error.message}</pre>
          <div className="crash__actions">
            <button className="btn" onClick={() => this.setState({ error: null })}>
              Try again
            </button>
            <button className="btn btn--ghost" onClick={() => (window.location.href = "/")}>
              Back to openings
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
