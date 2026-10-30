"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, Home, Terminal, ChevronDown, ChevronUp } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    console.error("[GG AudioHub Runtime Error]", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#0D0E12] text-foreground flex flex-col items-center justify-center p-4 sm:p-6 relative select-none font-sans">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-rose-500/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Centered Card */}
      <div className="w-full max-w-lg bg-[#16181E] border border-[#272A34] rounded-3xl p-8 sm:p-12 shadow-2xl relative z-10 flex flex-col items-center text-center">
        
        {/* 500 with Lightning Illustration */}
        <div className="mb-6 relative flex items-center justify-center">
          <svg
            viewBox="0 0 240 120"
            className="w-52 sm:w-60 h-auto drop-shadow-[0_10px_25px_rgba(225,29,72,0.3)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Number 5 Left */}
            <path
              d="M14 20 H56 V38 H32 V48 H46 C54 48 58 54 58 62 V72 C58 80 52 86 44 86 H14 V68 H40 V62 H14 Z"
              fill="#E11D48"
            />

            {/* Center 0 with Lightning Bolt */}
            <g transform="translate(85, 14)">
              <rect x="0" y="2" width="70" height="80" rx="35" fill="#E11D48" />
              <rect x="18" y="20" width="34" height="44" rx="17" fill="#16181E" />
              {/* Lightning Bolt */}
              <path
                d="M38 24 L26 44 H36 L30 60 L46 38 H34 Z"
                fill="#FFFFFF"
                className="animate-pulse"
              />
            </g>

            {/* Right 0 */}
            <g transform="translate(155, 14)">
              <rect x="0" y="2" width="70" height="80" rx="35" fill="#E11D48" />
              <rect x="18" y="20" width="34" height="44" rx="17" fill="#16181E" />
            </g>
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
          Internal Server Error
        </h1>

        {/* Subtitle */}
        <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-6">
          Something unexpected occurred on our end. You can{" "}
          <button
            onClick={() => reset()}
            className="text-gray-300 hover:text-white underline underline-offset-2 cursor-pointer font-medium"
          >
            try again
          </button>
          , or head over to{" "}
          <Link
            href="/"
            className="text-rose-500 hover:text-rose-400 font-semibold underline underline-offset-2"
          >
            Home
          </Link>
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full mb-4">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto h-10 px-5 rounded-xl border border-gray-700 bg-[#1D2028] text-gray-200 hover:border-white hover:text-white transition-all flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="w-full sm:w-auto h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-all flex items-center justify-center gap-2 text-sm font-semibold shadow-lg shadow-rose-600/20 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Head to Home</span>
          </Link>
        </div>

        {/* Technical Error Toggle */}
        <div className="w-full pt-4 border-t border-[#232630]">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-xs text-gray-400 hover:text-gray-300 flex items-center justify-center gap-1.5 mx-auto transition-colors cursor-pointer"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Detail Diagnostik Sistem</span>
            {showDetails ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>

          {showDetails && (
            <div className="mt-3 p-3 rounded-xl bg-[#111216] border border-[#272A34] text-left text-xs font-mono text-gray-400 break-all space-y-1">
              <div>
                <span className="text-gray-400">Pesan: </span>
                <span className="text-rose-400">{error.message || "Unknown error exception"}</span>
              </div>
              {error.digest && (
                <div>
                  <span className="text-gray-400">Digest: </span>
                  <span className="text-gray-200">{error.digest}</span>
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Footer Branding */}
      <footer className="mt-8 text-center text-xs text-gray-400/60" suppressHydrationWarning>
        &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
      </footer>
    </div>
  );
}
