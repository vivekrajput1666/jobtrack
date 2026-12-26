// Shown at once while a page fetches its data, so a slow page never looks frozen.
export default function Loading() {
  return (
    <main className="page loading" role="status" aria-label="Loading">
      <div className="bone short" />
      <div className="bone" />
      <div className="bone" />
    </main>
  );
}
