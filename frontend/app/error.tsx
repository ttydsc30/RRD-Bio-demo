"use client";

export default function ErrorPage({
  error,
  reset
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="panel space-y-4 p-8">
      <h1 className="font-serif text-4xl">Unable to load this page</h1>
      <p className="text-slate-600">{error.message}</p>
      <button onClick={reset} className="rounded-2xl bg-ink px-5 py-3 text-white">
        Retry
      </button>
    </div>
  );
}
