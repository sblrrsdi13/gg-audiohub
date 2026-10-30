"use client";

import { useEffect } from "react";
import { AlertOctagon, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GG AudioHub Fatal Error]", error);
  }, [error]);

  return (
    <html lang="en" className="dark h-full">
      <body className="min-h-full bg-[#090A0F] text-white flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="w-20 h-20 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-6">
          <AlertOctagon className="h-10 w-10 text-red-500 animate-pulse" />
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight mb-2">
          Critical Application Crash
        </h1>

        <p className="text-muted-foreground text-sm max-w-md mb-8">
          A fatal error occurred within the root layout of GG AudioHub. Please reload the application to restore operations.
        </p>

        <button
          onClick={() => reset()}
          className="h-11 px-6 rounded-md font-semibold bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/20 flex items-center gap-2 transition-colors cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Reload Application
        </button>

        {error.digest && (
          <p className="mt-8 text-xs font-mono text-muted-foreground/60">
            Crash Digest: {error.digest}
          </p>
        )}
      </body>
    </html>
  );
}

