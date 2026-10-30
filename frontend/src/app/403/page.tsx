"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ForbiddenPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#111216] text-white flex flex-col items-center justify-center p-6 text-center select-none relative font-sans">
      
      {/* Centered Content - Direct on Page (No Card) */}
      <div className="flex flex-col items-center max-w-md w-full my-auto z-10">
        
        {/* 403 in Montserrat ExtraBold with Shield Lock */}
        <div className="flex items-center justify-center font-[family-name:var(--font-montserrat)] font-extrabold text-[#E11D48] text-8xl sm:text-9xl tracking-normal leading-none select-none relative mb-2">
          <span>4</span>
          <span className="relative inline-flex items-center justify-center mx-1">
            <span>0</span>
            {/* Padlock Icon in Center of 0 */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <svg viewBox="0 0 32 32" className="w-8 h-8 sm:w-10 sm:h-10" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="6" y="14" width="20" height="15" rx="3" fill="#FFFFFF" />
                <path d="M10 14 V9 C10 5.7 12.7 3 16 3 C19.3 3 22 5.7 22 9 V14" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                <circle cx="16" cy="21" r="2" fill="#E11D48" />
              </svg>
            </div>
          </span>
          <span>3</span>
        </div>

        {/* Title in Montserrat ExtraBold */}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2 font-[family-name:var(--font-montserrat)]">
          Access Denied
        </h1>

        {/* Subtitle */}
        <p className="text-gray-400 text-xs sm:text-sm max-w-sm leading-relaxed">
          You don&apos;t have permission to access this protected area.{" "}
          <button
            onClick={() => router.back()}
            className="text-gray-300 hover:text-white underline underline-offset-2 cursor-pointer font-medium"
          >
            Go back
          </button>
          , or head over to{" "}
          <Link
            href="/dashboard"
            className="text-[#E11D48] hover:underline font-semibold"
          >
            Dashboard
          </Link>
        </p>

      </div>

      {/* Footer Branding */}
      <footer className="mt-auto pt-6 text-center text-xs text-gray-600" suppressHydrationWarning>
        &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
      </footer>
    </div>
  );
}
