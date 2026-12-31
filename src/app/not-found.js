import Link from "next/link";
export default function NotFound() {
  return (
    <main className="page container">
      <span className="eyebrow">404</span>
      <h1>That page wandered off.</h1>
      <p className="muted">The page may have moved or no longer exists.</p>
      <Link className="button" href="/">
        Back to home
      </Link>
    </main>
  );
}
