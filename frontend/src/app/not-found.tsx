"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#111216] text-white flex flex-col items-center justify-center p-6 text-center select-none relative font-sans">
      
      {/* Centered Content - Direct on Page (No Card) */}
      <div className="flex flex-col items-center max-w-md w-full my-auto z-10">
        
        {/* 404 in Montserrat ExtraBold (Clean without Ghost) */}
        <div className="font-[family-name:var(--font-montserrat)] font-extrabold text-[#E11D48] text-8xl sm:text-9xl tracking-tight leading-none select-none mb-4">
          404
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
