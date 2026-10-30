"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#111216] text-white flex flex-col items-center justify-center p-6 text-center select-none relative font-sans">
      
      {/* Centered Content - Direct on Page (No Card) */}
      <div className="flex flex-col items-center max-w-md w-full my-auto z-10">
        
        {/* 404 in Montserrat ExtraBold with Floating Ghost */}
        <div className="flex items-center justify-center font-[family-name:var(--font-montserrat)] font-extrabold text-[#E11D48] text-8xl sm:text-9xl tracking-normal leading-none select-none relative mb-2">
          <span>4</span>
          <span className="relative inline-flex items-center justify-center mx-1">
            <span>0</span>
            {/* Cute Ghost Peeking from inside the 0 */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none -translate-y-3 sm:-translate-y-4">
              <svg
                viewBox="0 0 50 60"
                className="w-12 h-14 sm:w-16 sm:h-20 animate-bounce"
                style={{ animationDuration: "3s" }}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Ghost Body */}
                <path
                  d="M12 25 C12 10 38 10 38 25 C38 38 35 46 33 48 C31 50 28 47 25 49 C22 51 19 47 16 49 C14 47 12 38 12 25 Z"
                  fill="#FFFFFF"
                />
                {/* Ghost Arms */}
                <path d="M12 28 Q4 22 7 17 Q11 17 14 24 Z" fill="#FFFFFF" />
                <path d="M38 28 Q46 22 43 17 Q39 17 36 24 Z" fill="#FFFFFF" />
                {/* Ghost Eyes */}
                <ellipse cx="21" cy="22" rx="2" ry="3" fill="#111216" />
                <ellipse cx="29" cy="22" rx="2" ry="3" fill="#111216" />
                <circle cx="22" cy="21" r="0.6" fill="#FFFFFF" />
                <circle cx="30" cy="21" r="0.6" fill="#FFFFFF" />
                {/* Ghost Mouth */}
                <ellipse cx="25" cy="29" rx="1.5" ry="2.2" fill="#111216" />
              </svg>
            </div>
          </span>
          <span>4</span>
        </div>

        {/* Title in Montserrat ExtraBold */}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2 font-[family-name:var(--font-montserrat)]">
          Page not found
        </h1>

        {/* Subtitle */}
        <p className="text-gray-400 text-xs sm:text-sm max-w-sm leading-relaxed">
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
            className="text-[#E11D48] hover:underline font-semibold"
          >
            Home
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
