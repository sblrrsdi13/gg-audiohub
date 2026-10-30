"use client";

import { useState, useEffect } from "react";
import { RefreshCw, Check, Copy } from "lucide-react";
import { FaDiscord, FaGithub, FaTiktok, FaInstagram, FaLinkedin } from "react-icons/fa6";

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
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("support@ggaudiohub.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0D0E12] text-foreground flex flex-col items-center justify-center p-4 sm:p-6 relative select-none font-sans">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Centered Card */}
      <div className="w-full max-w-lg bg-[#16181E] border border-[#272A34] rounded-3xl p-8 sm:p-12 shadow-2xl relative z-10 flex flex-col items-center text-center">
        
        {/* Isometric Traffic Cone & Barrier Illustration */}
        <div className="mb-6 relative flex items-center justify-center">
          <svg
            viewBox="0 0 160 160"
            className="w-28 h-28 sm:w-32 sm:h-32 drop-shadow-[0_12px_24px_rgba(239,68,68,0.25)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Barrier Stand Behind */}
            <rect x="26" y="44" width="20" height="66" rx="4" fill="#B91C1C" />
            <rect x="26" y="54" width="20" height="12" fill="#FFFFFF" />
            <rect x="26" y="78" width="20" height="12" fill="#FFFFFF" />
            <rect x="20" y="104" width="32" height="7" rx="3" fill="#7F1D1D" />

            {/* Base Ground Shadow */}
            <ellipse cx="85" cy="132" rx="45" ry="10" fill="#000000" fillOpacity="0.45" />

            {/* Cone Base */}
            <path d="M52 118 L118 118 L106 130 L40 130 Z" fill="#DC2626" />
            <path d="M40 130 L106 130 L106 134 L40 134 Z" fill="#991B1B" />

            {/* Cone Body Bottom Tier */}
            <path d="M56 118 L64 96 L106 96 L114 118 Z" fill="#EF4444" />
            {/* Lower White Stripe */}
            <path d="M64 96 L70 82 L100 82 L106 96 Z" fill="#FFFFFF" />
            {/* Middle Red Stripe */}
            <path d="M70 82 L75 68 L95 68 L100 82 Z" fill="#EF4444" />
            {/* Top White Stripe */}
            <path d="M75 68 L79 56 L91 56 L95 68 Z" fill="#FFFFFF" />
            {/* Top Red Tip */}
            <path d="M79 56 L84 40 Q85 38 86 40 L91 56 Z" fill="#EF4444" />

            {/* Shading & Sheen Highlights */}
            <path
              d="M84 40 L79 56 L75 68 L70 82 L64 96 L56 118 L60 118 L67 96 L72 82 L76 68 L80 56 L84 40 Z"
              fill="#FFFFFF"
              fillOpacity="0.25"
            />
            <path
              d="M86 40 L91 56 L95 68 L100 82 L106 96 L114 118 L110 118 L103 96 L98 82 L93 68 L89 56 L86 40 Z"
              fill="#000000"
              fillOpacity="0.15"
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
          Site is Under maintenance
        </h1>

        {/* Subtitle */}
        <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-6">
          You can still reach us at our social media accounts
        </p>

        {/* Social Media Icons */}
        <div className="flex items-center justify-center gap-3 mb-7">
          <a
            href="https://discord.gg/y4EesD87se"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full border border-gray-700/70 hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="Discord"
          >
            <FaDiscord className="w-4 h-4" />
          </a>
          <a
            href="https://github.com/sblrrsdi13"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full border border-gray-700/70 hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="GitHub"
          >
            <FaGithub className="w-4 h-4" />
          </a>
          <a
            href="https://www.tiktok.com/@sblrrsdi"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full border border-gray-700/70 hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="TikTok"
          >
            <FaTiktok className="w-4 h-4" />
          </a>
          <a
            href="https://www.instagram.com/_sblrrsdi"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full border border-gray-700/70 hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="Instagram"
          >
            <FaInstagram className="w-4 h-4" />
          </a>
          <a
            href="https://www.linkedin.com/in/sabilarrusdi"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full border border-gray-700/70 hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="LinkedIn"
          >
            <FaLinkedin className="w-4 h-4" />
          </a>
        </div>

        {/* Email Contact Pill */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs text-gray-400 mb-6">
          <span>Send us an Email</span>
          <button
            onClick={handleCopyEmail}
            className="px-3.5 py-1.5 rounded-full border border-gray-700 bg-[#1D2028] text-gray-200 hover:border-white hover:text-white transition-all flex items-center gap-1.5 cursor-pointer font-mono"
            title="Klik untuk menyalin email"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Tersalin!</span>
              </>
            ) : (
              <>
                <span>support@ggaudiohub.com</span>
                <Copy className="w-3 h-3 text-gray-400" />
              </>
            )}
          </button>
        </div>

        {/* Subtle Live Auto-Recovery Bar */}
        <div className="w-full pt-4 border-t border-[#232630] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <div className="flex items-center gap-2 font-mono">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>
              {countdown > 0 ? `Menghubungkan dalam ${countdown}d` : "Memeriksa..."}
            </span>
            {mounted && lastChecked && (
              <span className="text-gray-400/80 hidden sm:inline" suppressHydrationWarning>
                ({lastChecked.toLocaleTimeString()})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onRetry()}
              disabled={isChecking}
              className="px-3 py-1.5 rounded-lg bg-[#22252F] hover:bg-[#2A2E3A] text-gray-300 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isChecking ? "animate-spin" : ""}`} />
              <span>{isChecking ? "Memeriksa..." : "Coba Sambungkan"}</span>
            </button>
            {onBypass && (
              <button
                onClick={onBypass}
                className="px-2.5 py-1.5 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                Abaikan
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Footer Branding */}
      <footer className="mt-8 text-center text-xs text-gray-400/60" suppressHydrationWarning>
        &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
      </footer>
    </div>
  );
}
