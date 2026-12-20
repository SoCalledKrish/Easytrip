import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-state">
      <span className="section-label">404</span>
      <h1>That place doesn&apos;t exist here.</h1>
      <p>We couldn&apos;t find the destination or travel page you were looking for.</p>
      <div className="page-state-actions">
        <Link href="/cities" className="primary-button">
          Browse cities
        </Link>
      </div>
    </section>
  );
}
