"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LayoutDashboard, ShieldAlert } from "lucide-react";

export default function ForbiddenPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#0D0E12] text-foreground flex flex-col items-center justify-center p-4 sm:p-6 relative select-none font-sans">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-rose-500/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Centered Card */}
      <div className="w-full max-w-lg bg-[#16181E] border border-[#272A34] rounded-3xl p-8 sm:p-12 shadow-2xl relative z-10 flex flex-col items-center text-center">
        
        {/* 403 with Security Lock Illustration */}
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

            {/* Shield Center in place of 0 */}
            <g transform="translate(85, 14)">
              <rect x="0" y="2" width="70" height="80" rx="35" fill="#E11D48" />
              <rect x="18" y="20" width="34" height="44" rx="17" fill="#16181E" />
              {/* Padlock Icon */}
              <rect x="25" y="38" width="20" height="18" rx="4" fill="#FFFFFF" />
              <path
                d="M29 38 V32 C29 27 41 27 41 32 V38"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="35" cy="46" r="2" fill="#E11D48" />
            </g>

            {/* Number 3 Right */}
            <g transform="translate(155, 14)">
              <path
                d="M10 8 H52 V28 H28 V40 H44 C52 40 56 46 56 54 V66 C56 74 50 82 40 82 H10 V64 H38 V56 H22 V40 H38 V26 H10 Z"
                fill="#E11D48"
              />
            </g>
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
          Access Denied
        </h1>

        {/* Subtitle */}
        <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-8">
          You don&apos;t have permission to view this restricted area.{" "}
          <button
            onClick={() => router.back()}
            className="text-gray-300 hover:text-white underline underline-offset-2 cursor-pointer font-medium"
          >
            Go back
          </button>
          , or head over to{" "}
          <Link
            href="/dashboard"
            className="text-rose-500 hover:text-rose-400 font-semibold underline underline-offset-2"
          >
            Dashboard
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
            href="/dashboard"
            className="w-full sm:w-auto h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-all flex items-center justify-center gap-2 text-sm font-semibold shadow-lg shadow-rose-600/20 cursor-pointer"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Head to Dashboard</span>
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
