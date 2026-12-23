import { Component, Suspense, type ReactNode } from 'react';
import { GITHUB_RELEASE_URL } from '../utils/osDetect';

// A tab left open across a deployment may still request a retired page bundle.
export class PageBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) {
      return (
        <Suspense fallback={<p role="status" className="px-6 py-20">Loading page…</p>}>
          {this.props.children}
        </Suspense>
      );
    }
    return (
      <section role="alert" className="mx-auto max-w-xl px-6 py-32 text-[var(--ink)]">
        <h1 className="text-2xl font-semibold">This page couldn’t load</h1>
        <p className="my-4">Reload to get the latest page, or download Kosh directly from GitHub.</p>
        <div className="flex flex-wrap items-center gap-5">
          <button type="button" onClick={() => window.location.reload()}
            className="cursor-pointer bg-[var(--cta-bg)] px-4 py-2 text-[var(--cta-ink)]">
            Reload page
          </button>
          <a className="underline underline-offset-4" href={GITHUB_RELEASE_URL}>Download on GitHub</a>
        </div>
      </section>
    );
  }
}
