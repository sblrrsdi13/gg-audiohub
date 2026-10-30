"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Terminal, ChevronDown, ChevronUp } from "lucide-react";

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
    <div className="min-h-screen bg-[#111216] text-white flex flex-col items-center justify-center p-6 text-center select-none relative font-sans">
      
      {/* Centered Content - Direct on Page (No Card) */}
      <div className="flex flex-col items-center max-w-md w-full my-auto z-10">
        
        {/* 500 in Montserrat ExtraBold with Lightning */}
        <div className="flex items-center justify-center font-[family-name:var(--font-montserrat)] font-extrabold text-[#E11D48] text-8xl sm:text-9xl tracking-normal leading-none select-none relative mb-2">
          <span>5</span>
          <span className="relative inline-flex items-center justify-center mx-1">
            <span>0</span>
            {/* Lightning Bolt inside first 0 */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <svg viewBox="0 0 32 32" className="w-8 h-8 sm:w-10 sm:h-10 animate-pulse" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 4 L8 18 H16 L12 28 L24 14 H16 Z" fill="#FFFFFF" />
              </svg>
            </div>
          </span>
          <span>0</span>
        </div>

        {/* Title in Montserrat ExtraBold */}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2 font-[family-name:var(--font-montserrat)]">
          Internal Server Error
        </h1>

        {/* Subtitle */}
        <p className="text-gray-400 text-xs sm:text-sm max-w-sm leading-relaxed mb-4">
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
            className="text-[#E11D48] hover:underline font-semibold"
          >
            Home
          </Link>
        </p>

        {/* Technical Error Toggle */}
        <div className="w-full pt-4 text-center">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-xs text-gray-500 hover:text-gray-300 flex items-center justify-center gap-1 mx-auto transition-colors cursor-pointer"
          >
            <Terminal className="h-3 w-3" />
            <span>Detail Error</span>
            {showDetails ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>

          {showDetails && (
            <div className="mt-3 p-3 rounded-xl bg-[#171920] border border-gray-800 text-left text-xs font-mono text-gray-400 break-all space-y-1">
              <div>
                <span className="text-gray-500">Pesan: </span>
                <span className="text-rose-400">{error.message || "Unknown error"}</span>
              </div>
              {error.digest && (
                <div>
                  <span className="text-gray-500">Digest: </span>
                  <span className="text-gray-300">{error.digest}</span>
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Footer Branding */}
      <footer className="mt-auto pt-6 text-center text-xs text-gray-600" suppressHydrationWarning>
        &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
      </footer>
    </div>
  );
}
