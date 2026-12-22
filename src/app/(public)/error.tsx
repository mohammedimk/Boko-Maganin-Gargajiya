"use client";

import { useEffect } from "react";

export default function PublicError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="container-page max-w-xl py-16 text-center" role="alert">
      <h1 className="text-3xl font-bold">Something went wrong / Wani abu ya faru</h1>
      <p className="mt-3">We could not load this page. Please try again.</p>
      <p className="mt-1">Ba mu iya loda wannan shafi ba. Don Allah a sake gwadawa.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-6">Try again / Sake gwadawa</button>
    </div>
  );
}
