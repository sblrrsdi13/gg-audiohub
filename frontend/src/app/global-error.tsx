"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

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
      <body className="min-h-full bg-[#111216] text-white flex flex-col items-center justify-center p-6 text-center select-none font-sans">
        
        <div className="flex flex-col items-center max-w-md w-full my-auto z-10">
          <div className="w-14 h-14 rounded-2xl bg-[#E11D48]/10 border border-[#E11D48]/30 flex items-center justify-center mb-6">
            <AlertTriangle className="h-7 w-7 text-[#E11D48] animate-pulse" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
            Critical System Error
          </h1>

          <p className="text-gray-400 text-xs sm:text-sm max-w-sm leading-relaxed mb-6">
            A fatal error occurred within the root application layout. Please reload to restore operations.
          </p>

          <button
            onClick={() => reset()}
            className="px-5 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white transition-all flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reload Application</span>
          </button>

          {error.digest && (
            <p className="mt-6 text-[11px] font-mono text-gray-500">
              Digest: {error.digest}
            </p>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-auto pt-6 text-center text-xs text-gray-600" suppressHydrationWarning>
          &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
