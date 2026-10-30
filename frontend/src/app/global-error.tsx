"use client";

import { useEffect } from "react";
import { RefreshCw, AlertTriangle } from "lucide-react";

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
      <body className="min-h-full bg-[#0D0E12] text-white flex flex-col items-center justify-center p-4 sm:p-6 font-sans select-none">
        {/* Subtle Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-[140px] pointer-events-none" />

        {/* Main Centered Card */}
        <div className="w-full max-w-lg bg-[#16181E] border border-[#272A34] rounded-3xl p-8 sm:p-12 shadow-2xl relative z-10 flex flex-col items-center text-center">
          
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mb-6">
            <AlertTriangle className="h-8 w-8 text-rose-500 animate-pulse" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
            Critical System Error
          </h1>

          <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-6">
            A fatal error occurred within the root application layout. Please reload to restore operations.
          </p>

          <button
            onClick={() => reset()}
            className="w-full sm:w-auto h-10 px-6 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-all flex items-center justify-center gap-2 text-sm font-semibold shadow-lg shadow-rose-600/20 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reload Application</span>
          </button>

          {error.digest && (
            <p className="mt-6 text-[11px] font-mono text-gray-400">
              Digest: {error.digest}
            </p>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-xs text-gray-400/60" suppressHydrationWarning>
          &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
