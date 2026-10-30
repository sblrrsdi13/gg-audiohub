"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Wrench, RefreshCw, Radio, Sparkles } from "lucide-react";

export default function MaintenancePage() {
  return (
    <div className="min-h-screen bg-[#090A0F] text-foreground flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden select-none">
      {/* Background Decorative Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-20 right-10 w-[350px] h-[350px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Navbar */}
      <header className="flex items-center justify-between z-10 max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <img 
            src="/GG-AudioHub.svg" 
            alt="GG AudioHub Logo" 
            className="w-8 h-8" 
          />
          <span className="font-extrabold text-lg tracking-tight text-white">
            GG AudioHub
          </span>
        </div>
        <span className="text-xs font-mono text-primary border border-primary/30 rounded-full px-3 py-1 bg-primary/10 backdrop-blur-md flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
          SYSTEM_MAINTENANCE_503
        </span>
      </header>

      {/* Center Content */}
      <main className="flex-1 flex flex-col items-center justify-center text-center z-10 my-12 max-w-lg mx-auto">
        {/* Animated Maintenance Graphic */}
        <div className="relative mb-8 flex items-center justify-center">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 border-primary/30 flex items-center justify-center bg-primary/10 relative shadow-lg shadow-primary/10">
            <Wrench className="h-12 w-12 text-primary animate-bounce" />
          </div>
        </div>

        {/* Heading */}
        <div className="relative">
          <span className="text-6xl sm:text-8xl font-black tracking-tighter bg-gradient-to-b from-white via-primary/80 to-primary/30 bg-clip-text text-transparent drop-shadow-2xl font-mono">
            503
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-4 tracking-tight">
          Pemeliharaan Sistem Sedang Berlangsung
        </h2>
        
        <p className="text-muted-foreground text-sm sm:text-base mt-2.5 max-w-md leading-relaxed">
          Kami sedang melakukan pemeliharaan rutin dan peningkatan performa server konversi audio untuk memberikan pengalaman yang lebih cepat dan stabil.
        </p>

        {/* Live Status Card */}
        <div className="rounded-xl bg-card/60 border border-border/60 p-4 mt-6 w-full max-w-md text-xs text-left space-y-2 backdrop-blur-sm">
          <div className="flex items-center justify-between text-muted-foreground pb-2 border-b border-border/40">
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Status Pemeliharaan:
            </span>
            <span className="font-semibold text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Optimalisasi Server
            </span>
          </div>
          <div className="flex items-center justify-between text-muted-foreground">
            <span>Estimasi Selesai:</span>
            <span className="text-foreground font-mono">Segera</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-8">
          <Button 
            onClick={() => window.location.reload()}
            className="h-11 px-6 font-semibold shadow-lg shadow-primary/20 gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Cek Status Terbaru
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-muted-foreground/50 z-10">
        &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
      </footer>
    </div>
  );
}
