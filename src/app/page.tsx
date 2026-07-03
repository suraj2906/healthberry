import Link from "next/link";

// Kiosk welcome screen — what the tablet shows between patients.
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="mb-2 text-sm font-medium uppercase tracking-widest text-[var(--brand)]">
        Eat Good. Look Great!
      </div>
      <h1 className="text-5xl font-bold tracking-tight text-stone-800">
        HealthBerry
      </h1>
      <p className="mt-1 text-stone-500">by Riddhi Punamiya</p>

      <p className="mt-8 max-w-md text-lg text-stone-600">
        Welcome! Please fill in a short intake form so we can plan the right
        programme for you. It takes about 10 minutes.
      </p>

      <Link
        href="/intake"
        className="mt-10 rounded-2xl bg-[var(--brand)] px-12 py-5 text-2xl font-medium text-white shadow-lg transition hover:brightness-95"
      >
        Tap to begin
      </Link>

      <Link
        href="/clinician"
        className="mt-16 text-sm text-stone-400 hover:text-stone-600"
      >
        Staff login →
      </Link>
    </main>
  );
}
