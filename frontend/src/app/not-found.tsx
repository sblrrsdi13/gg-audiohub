"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Headphones, ArrowLeft, Home, Compass, Radio } from "lucide-react";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#090A0F] text-foreground flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden select-none">
      {/* Background Decorative Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-20 right-10 w-[350px] h-[350px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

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
        <span className="text-xs font-mono text-muted-foreground/60 border border-border/50 rounded-full px-3 py-1 bg-card/40 backdrop-blur-md">
          ERR_CODE: 404_NOT_FOUND
        </span>
      </header>

      {/* Center Content */}
      <main className="flex-1 flex flex-col items-center justify-center text-center z-10 my-12 max-w-lg mx-auto">
        {/* Animated Soundwave / Disc Graphic */}
        <div className="relative mb-8 flex items-center justify-center">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-primary/30 flex items-center justify-center bg-primary/5 animate-pulse relative">
            <Radio className="h-12 w-12 text-primary animate-bounce opacity-80" />
            <div className="absolute inset-0 rounded-full border border-purple-500/20 scale-125 animate-ping opacity-25" />
          </div>
        </div>

        {/* 404 Heading */}
        <div className="relative">
          <span className="text-7xl sm:text-9xl font-black tracking-tighter bg-gradient-to-b from-white via-gray-200 to-gray-600 bg-clip-text text-transparent drop-shadow-2xl font-mono">
            404
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-4 tracking-tight">
          Frekuensi Audio Tidak Ditemukan
        </h2>
        
        <p className="text-muted-foreground text-sm sm:text-base mt-2.5 max-w-md leading-relaxed">
          Oops! Halaman atau rekaman audio yang Anda tuju sepertinya telah dipindahkan, terhapus, atau tidak pernah ada di server.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mt-8 w-full sm:w-auto">
          <Button 
            asChild
            className="w-full sm:w-auto h-11 px-6 font-semibold shadow-lg shadow-primary/20 gap-2"
          >
            <Link href="/dashboard">
              <Home className="h-4 w-4" />
              Kembali ke Dashboard
            </Link>
          </Button>

          <Button 
            variant="outline"
            onClick={() => router.back()}
            className="w-full sm:w-auto h-11 px-6 border-border hover:bg-secondary gap-2 text-muted-foreground hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Halaman Sebelumnya
          </Button>
        </div>

        {/* Quick Links */}
        <div className="mt-10 pt-6 border-t border-border/40 flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <Link href="/dashboard/audio" className="hover:text-primary transition-colors flex items-center gap-1.5">
            <Headphones className="h-3.5 w-3.5" />
            Upload Audio
          </Link>
          <span>&bull;</span>
          <Link href="/dashboard/library" className="hover:text-primary transition-colors flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" />
            Audio Library
          </Link>
          <span>&bull;</span>
          <Link href="/dashboard/help" className="hover:text-primary transition-colors">
            Pusat Bantuan
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-muted-foreground/50 z-10" suppressHydrationWarning>
        &copy; {new Date().getFullYear()} GG AudioHub. All systems operational.
      </footer>
    </div>
  );
}

