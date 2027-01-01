'use client'
export default function StudioError({ reset }: { reset: () => void }) {
  return (
    <main className="store">
      <section className="wrap section">
        <h1>Studio unavailable</h1>
        <p>We couldn’t load all records. Please retry.</p>
        <button className="btn" onClick={reset}>
          Try again
        </button>
      </section>
    </main>
  )
}
