"use client";
export default function Error({ reset }) {
  return (
    <main className="page container">
      <h1>Something went wrong</h1>
      <p className="muted">We could not load this page. Please try again.</p>
      <button className="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
