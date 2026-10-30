"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#0D0E12] text-foreground flex flex-col items-center justify-center p-4 sm:p-6 relative select-none font-sans">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Centered Card */}
      <div className="w-full max-w-lg bg-[#16181E] border border-[#272A34] rounded-3xl p-8 sm:p-12 shadow-2xl relative z-10 flex flex-col items-center text-center">
        
        {/* 404 with Ghost Vector Illustration */}
        <div className="mb-6 relative flex items-center justify-center">
          <svg
            viewBox="0 0 240 120"
            className="w-52 sm:w-60 h-auto drop-shadow-[0_10px_25px_rgba(225,29,72,0.3)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Number 4 Left */}
            <path
              d="M44 20 V64 H14 V48 L32 20 Z M44 64 V96 H30 V78 H4 V58 L34 16 H44 V20 Z"
              fill="#E11D48"
            />

            {/* Number 0 Center Outer */}
            <rect x="85" y="16" width="70" height="80" rx="35" fill="#E11D48" />
            {/* Number 0 Center Inner Hole */}
            <rect x="103" y="34" width="34" height="44" rx="17" fill="#16181E" />

            {/* Ghost Peeking from inside the 0 */}
            <g className="animate-bounce" style={{ animationDuration: "2.8s" }}>
              {/* Ghost Body */}
              <path
                d="M102 46 C102 24 138 24 138 46 C138 58 135 68 133 70 C131 72 128 68 125 70 C122 72 118 68 115 70 C112 72 109 68 107 70 C105 68 102 58 102 46 Z"
                fill="#FFFFFF"
              />
              {/* Ghost Left Arm */}
              <path d="M102 48 Q94 42 96 36 Q100 36 104 44 Z" fill="#FFFFFF" />
              {/* Ghost Right Arm */}
              <path d="M138 48 Q146 42 144 36 Q140 36 136 44 Z" fill="#FFFFFF" />
              {/* Ghost Eyes */}
              <ellipse cx="114" cy="38" rx="2.5" ry="3.5" fill="#111216" />
              <ellipse cx="126" cy="38" rx="2.5" ry="3.5" fill="#111216" />
              {/* Eye Highlights */}
              <circle cx="115" cy="37" r="0.8" fill="#FFFFFF" />
              <circle cx="127" cy="37" r="0.8" fill="#FFFFFF" />
              {/* Ghost Mouth (Cute little 'o') */}
              <ellipse cx="120" cy="46" rx="2" ry="3" fill="#111216" />
            </g>

            {/* Number 4 Right */}
            <g transform="translate(142, 0)">
              <path
                d="M44 20 V64 H14 V48 L32 20 Z M44 64 V96 H30 V78 H4 V58 L34 16 H44 V20 Z"
                fill="#E11D48"
              />
            </g>
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
          Page not found
        </h1>

        {/* Subtitle */}
        <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-8">
          The Page you are looking for doesn&apos;t exist or an other error occurred.{" "}
          <button
            onClick={() => router.back()}
            className="text-gray-300 hover:text-white underline underline-offset-2 cursor-pointer font-medium"
          >
            Go back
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
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
          <button
            onClick={() => router.back()}
            className="w-full sm:w-auto h-10 px-5 rounded-xl border border-gray-700 bg-[#1D2028] text-gray-200 hover:border-white hover:text-white transition-all flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>

          <Link
            href="/"
            className="w-full sm:w-auto h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-all flex items-center justify-center gap-2 text-sm font-semibold shadow-lg shadow-rose-600/20 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Head to Home</span>
          </Link>
        </div>

      </div>

      {/* Footer Branding */}
      <footer className="mt-8 text-center text-xs text-gray-400/60" suppressHydrationWarning>
        &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
      </footer>
    </div>
  );
}
