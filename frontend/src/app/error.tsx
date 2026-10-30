"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home, Terminal, ChevronDown, ChevronUp } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Log the error to console or error tracking service
    console.error("[GG AudioHub Runtime Error]", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#090A0F] text-foreground flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden select-none">
      {/* Background Decorative Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-20 right-10 w-[350px] h-[350px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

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
        <span className="text-xs font-mono text-red-400/80 border border-red-500/30 rounded-full px-3 py-1 bg-red-500/10 backdrop-blur-md">
          ERR_CODE: 500_SYSTEM_FAULT
        </span>
      </header>

      {/* Center Content */}
      <main className="flex-1 flex flex-col items-center justify-center text-center z-10 my-12 max-w-lg mx-auto">
        {/* Animated Warning Graphic */}
        <div className="relative mb-8 flex items-center justify-center">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 border-red-500/30 flex items-center justify-center bg-red-500/10 relative rotate-3 shadow-lg shadow-red-500/10">
            <AlertTriangle className="h-12 w-12 text-red-400 animate-pulse -rotate-3" />
          </div>
        </div>

        {/* Heading */}
        <div className="relative">
          <span className="text-6xl sm:text-8xl font-black tracking-tighter bg-gradient-to-b from-red-200 via-red-400 to-red-800 bg-clip-text text-transparent drop-shadow-2xl font-mono">
            500
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-4 tracking-tight">
          Terjadi Gangguan pada Sistem
        </h2>
        
        <p className="text-muted-foreground text-sm sm:text-base mt-2.5 max-w-md leading-relaxed">
          Maaf, terjadi kesalahan tak terduga saat memproses permintaan Anda. Data audio Anda tetap aman dan teknisi sistem telah menerima notifikasi ini.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mt-8 w-full sm:w-auto">
          <Button 
            onClick={() => reset()}
            className="w-full sm:w-auto h-11 px-6 font-semibold bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/20 gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Coba Muat Ulang
          </Button>

          <Button 
            asChild
            variant="outline"
            className="w-full sm:w-auto h-11 px-6 border-border hover:bg-secondary gap-2 text-muted-foreground hover:text-white"
          >
            <Link href="/dashboard">
              <Home className="h-4 w-4" />
              Kembali ke Dashboard
            </Link>
          </Button>
        </div>

        {/* Collapsible Debug / Technical Error Details */}
        <div className="mt-8 w-full text-left">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center justify-between w-full px-3 py-2 text-xs text-muted-foreground hover:text-white rounded-md bg-secondary/30 hover:bg-secondary/50 border border-border/40 transition-colors"
          >
            <span className="flex items-center gap-2 font-mono">
              <Terminal className="h-3.5 w-3.5 text-primary" />
              Technical Error Details
            </span>
            {showDetails ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          {showDetails && (
            <div className="mt-2 p-3 rounded-md bg-black/60 border border-red-500/20 text-left font-mono text-[11px] text-red-300/90 overflow-x-auto max-h-48 space-y-1">
              <div>
                <span className="text-muted-foreground">Message: </span>
                <span>{error.message || "Unknown client-side exception"}</span>
              </div>
              {error.digest && (
                <div>
                  <span className="text-muted-foreground">Digest: </span>
                  <span className="text-white">{error.digest}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-muted-foreground/50 z-10" suppressHydrationWarning>
        &copy; {new Date().getFullYear()} GG AudioHub. Disaster Recovery Protected.
      </footer>
    </div>
  );
}

