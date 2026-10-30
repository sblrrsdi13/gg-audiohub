"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ForbiddenPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#111216] text-white flex flex-col items-center justify-center p-6 text-center select-none relative font-sans">
      
      {/* Centered Content - Direct on Page (No Card) */}
      <div className="flex flex-col items-center max-w-md w-full my-auto z-10">
        
        {/* 403 in Montserrat ExtraBold */}
        <div className="font-montserrat font-extrabold text-[#E11D48] text-8xl sm:text-9xl tracking-tight leading-none select-none mb-4">
          403
        </div>

        {/* Title in Poppins SemiBold */}
        <h1 className="font-poppins font-semibold text-2xl sm:text-3xl tracking-tight text-white mb-2">
          Access Denied
        </h1>

        {/* Subtitle in Poppins Regular */}
        <p className="font-poppins font-normal text-gray-400 text-xs sm:text-sm max-w-sm leading-relaxed">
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
      <footer className="mt-auto pt-6 text-center text-xs text-gray-600 font-[family-name:var(--font-poppins)]" suppressHydrationWarning>
        &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
      </footer>
    </div>
  );
}
