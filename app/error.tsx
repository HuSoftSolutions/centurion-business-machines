"use client";

import { CallLink } from "./site";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="site">
      <section className="inner-hero">
        <div className="wrap">
          <h1>This page couldn’t load.</h1>
          <p>Try again or call the Albany shop for help.</p>
          <div className="actions">
            <button type="button" className="button" onClick={reset}>
              Try Again
            </button>
            <CallLink />
          </div>
        </div>
      </section>
    </main>
  );
}
