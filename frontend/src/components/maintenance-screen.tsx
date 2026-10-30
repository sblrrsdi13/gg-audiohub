"use client";

import { useState } from "react";
import { Wrench, RefreshCw, Server, AlertCircle, WifiOff, CheckCircle2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MaintenanceScreenProps {
  onRetry: () => Promise<boolean>;
  isChecking: boolean;
  countdown: number;
  lastChecked: Date | null;
  onBypass?: () => void;
}

export function MaintenanceScreen({
  onRetry,
  isChecking,
  countdown,
  lastChecked,
  onBypass,
}: MaintenanceScreenProps) {
  const [retryResult, setRetryResult] = useState<"success" | "failed" | null>(null);

  const handleManualRetry = async () => {
    setRetryResult(null);
    const success = await onRetry();
    if (!success) {
      setRetryResult("failed");
      setTimeout(() => setRetryResult(null), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-[#090A0F] text-foreground flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden select-none">
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-amber-500/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute -bottom-20 right-10 w-[400px] h-[400px] bg-red-600/10 rounded-full blur-[130px] pointer-events-none" />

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
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-amber-400 border border-amber-500/30 rounded-full px-3 py-1 bg-amber-500/10 backdrop-blur-md flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            SERVER_MAINTENANCE / OFFLINE
          </span>
        </div>
      </header>

      {/* Center Content */}
      <main className="flex-1 flex flex-col items-center justify-center text-center z-10 my-10 max-w-lg mx-auto">
        {/* Animated Visual Radar / Server Graphic */}
        <div className="relative mb-8 flex items-center justify-center">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border-2 border-amber-500/30 flex items-center justify-center bg-amber-500/10 relative shadow-2xl shadow-amber-500/10 backdrop-blur-md">
            <WifiOff className="h-12 w-12 text-amber-400 animate-pulse" />
            <div className="absolute inset-0 rounded-3xl border border-amber-500/20 scale-125 animate-ping opacity-25" />
          </div>
        </div>

        {/* Heading */}
        <div className="relative">
          <span className="text-5xl sm:text-7xl font-black tracking-tighter bg-gradient-to-b from-white via-amber-100 to-amber-600 bg-clip-text text-transparent drop-shadow-2xl font-mono">
            MAINTENANCE
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-4 tracking-tight">
          Server Sedang Dalam Pemeliharaan
        </h2>
        
        <p className="text-muted-foreground text-sm sm:text-base mt-2.5 max-w-md leading-relaxed">
          Layanan backend GG AudioHub saat ini sedang tidak aktif atau dalam jadwal pemeliharaan rutin. Data Anda tetap tersimpan dengan aman di database.
        </p>

        {/* Real-time Status Card */}
        <div className="rounded-xl bg-[#111216]/90 border border-border/80 p-4 mt-6 w-full text-xs text-left space-y-2.5 backdrop-blur-md shadow-lg">
          <div className="flex items-center justify-between text-muted-foreground pb-2 border-b border-border/50">
            <span className="flex items-center gap-1.5 font-medium">
              <Server className="h-3.5 w-3.5 text-amber-400" />
              Status Backend API:
            </span>
            <span className="font-semibold text-amber-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              Offline / Standby
            </span>
          </div>

          <div className="flex items-center justify-between text-muted-foreground">
            <span>Pemeriksaan Otomatis:</span>
            <span className="text-foreground font-mono">
              {countdown > 0 ? `Menghubungkan dalam ${countdown}d...` : "Memeriksa..."}
            </span>
          </div>

          {lastChecked && (
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Pemeriksaan Terakhir:</span>
              <span className="text-muted-foreground font-mono">
                {lastChecked.toLocaleTimeString()}
              </span>
            </div>
          )}
        </div>

        {/* Retry Result Alert */}
        {retryResult === "failed" && (
          <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Server masih belum merespons. Pastikan backend & tunnel Ngrok telah dinyalakan di laptop Anda.</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mt-8 w-full sm:w-auto">
          <Button 
            onClick={handleManualRetry}
            disabled={isChecking}
            className="w-full sm:w-auto h-11 px-6 font-semibold bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/20 gap-2 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${isChecking ? "animate-spin" : ""}`} />
            {isChecking ? "Memeriksa Server..." : "Coba Sambungkan Sekarang"}
          </Button>

          {onBypass && (
            <Button 
              variant="outline"
              onClick={onBypass}
              className="w-full sm:w-auto h-11 px-5 border-border hover:bg-secondary gap-2 text-muted-foreground hover:text-white"
            >
              Abaikan & Buka Web
            </Button>
          )}
        </div>

        {/* Instruction Note for Server Admin */}
        <div className="mt-8 p-3.5 rounded-lg bg-secondary/30 border border-border/40 text-[11px] text-muted-foreground max-w-md text-left space-y-1">
          <p className="font-semibold text-foreground flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-primary" />
            Catatan untuk Administrator:
          </p>
          <p>
            Untuk mengaktifkan kembali server, jalankan file <code className="text-primary font-mono bg-primary/10 px-1 py-0.5 rounded">start-audiohub.bat</code> di laptop Anda. Layanan akan otomatis tersambung kembali begitu backend online.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-muted-foreground/50 z-10">
        &copy; {new Date().getFullYear()} GG AudioHub. Auto-Recovery Enabled.
      </footer>
    </div>
  );
}
