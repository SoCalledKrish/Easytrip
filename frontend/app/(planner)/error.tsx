"use client";

export default function PlannerError() {
  return (
    <section className="page-state">
      <span className="section-label">SOMETHING WENT WRONG</span>
      <h1>We couldn&apos;t load this page.</h1>
      <p>The travel information is not reachable right now. Please try again.</p>
      <div className="page-state-actions">
        <button type="button" className="primary-button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    </section>
  );
}
