"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ShieldAlert, ArrowLeft, Home, LogIn } from "lucide-react";

export default function ForbiddenPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#090A0F] text-foreground flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden select-none">
      {/* Background Decorative Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-20 right-10 w-[350px] h-[350px] bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Navbar */}
      <header className="flex items-center justify-between z-10 max-w-6xl w-full mx-auto">
        <Link href="/" className="flex items-center gap-2.5 group">
          <img 
            src="/GG-AudioHub.svg" 
            alt="GG AudioHub Logo" 
            className="w-8 h-8 transition-transform group-hover:scale-105" 
          />
          <span className="font-extrabold text-lg tracking-tight text-white">
            GG AudioHub
          </span>
        </Link>
        <span className="text-xs font-mono text-amber-400/80 border border-amber-500/30 rounded-full px-3 py-1 bg-amber-500/10 backdrop-blur-md">
          ERR_CODE: 403_FORBIDDEN
        </span>
      </header>

      {/* Center Content */}
      <main className="flex-1 flex flex-col items-center justify-center text-center z-10 my-12 max-w-lg mx-auto">
        {/* Animated Shield Graphic */}
        <div className="relative mb-8 flex items-center justify-center">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 border-amber-500/30 flex items-center justify-center bg-amber-500/10 relative shadow-lg shadow-amber-500/10">
            <ShieldAlert className="h-12 w-12 text-amber-400 animate-pulse" />
          </div>
        </div>

        {/* Heading */}
        <div className="relative">
          <span className="text-6xl sm:text-8xl font-black tracking-tighter bg-gradient-to-b from-amber-200 via-amber-400 to-amber-700 bg-clip-text text-transparent drop-shadow-2xl font-mono">
            403
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-4 tracking-tight">
          Akses Terbatas & Dilindungi
        </h2>
        
        <p className="text-muted-foreground text-sm sm:text-base mt-2.5 max-w-md leading-relaxed">
          Area ini dikhususkan bagi Administrator atau Super Admin GG AudioHub. Akun Anda saat ini tidak memiliki tingkat perizinan yang sesuai untuk membuka halaman ini.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mt-8 w-full sm:w-auto">
          <Button 
            asChild
            className="w-full sm:w-auto h-11 px-6 font-semibold bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/20 gap-2"
          >
            <Link href="/dashboard">
              <Home className="h-4 w-4" />
              Kembali ke Dashboard
            </Link>
          </Button>

          <Button 
            asChild
            variant="outline"
            className="w-full sm:w-auto h-11 px-6 border-border hover:bg-secondary gap-2 text-muted-foreground hover:text-white"
          >
            <Link href="/login">
              <LogIn className="h-4 w-4" />
              Ganti Akun Admin
            </Link>
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-muted-foreground/50 z-10" suppressHydrationWarning>
        &copy; {new Date().getFullYear()} GG AudioHub. Role-Based Access Security.
      </footer>
    </div>
  );
}

