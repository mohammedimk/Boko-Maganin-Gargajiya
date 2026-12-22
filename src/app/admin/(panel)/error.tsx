"use client";

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="card p-6">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-sm">{error.message}</p>
      <button onClick={reset} className="btn btn-primary mt-4">Try again</button>
    </div>
  );
}
