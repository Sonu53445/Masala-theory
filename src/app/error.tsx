"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center text-espresso">
      <h1 className="font-display text-3xl text-terracotta sm:text-4xl">
        Masala Theory
      </h1>
      <p className="mt-3 max-w-md text-base text-espresso/80">
        Something updated while your tab was open. Reload to get the latest page.
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-terracotta px-6 py-3 text-sm font-semibold text-cream hover:bg-terracotta-dark"
        >
          Reload Page
        </button>
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full border border-espresso/20 bg-cream-soft px-6 py-3 text-sm font-semibold text-espresso hover:border-terracotta"
        >
          Try Again
        </button>
      </div>
    </main>
  );
}
