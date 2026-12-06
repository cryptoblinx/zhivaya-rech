import { Component, type ReactNode } from "react";

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section className="card stack" role="alert" style={{ marginTop: 24 }}>
        <h1 style={{ fontSize: 22, margin: 0 }}>This screen hit a problem</h1>
        <p className="muted" style={{ margin: 0 }}>Your progress is saved. Go back or reload to try again.</p>
        <p className="muted" style={{ margin: 0, fontSize: 13, overflowWrap: "anywhere" }}>{this.state.error.message}</p>
        <div className="row">
          <button className="btn btn-filled" onClick={() => location.reload()}>Reload</button>
          <button className="btn btn-text" onClick={() => history.back()}>Go back</button>
        </div>
      </section>
    );
  }
}
