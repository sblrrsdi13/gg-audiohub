"use client";

import { useState, useEffect } from "react";
import { RefreshCw } from "lucide-react";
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#111216] text-white flex flex-col items-center justify-center p-6 text-center select-none relative font-sans">
      
      {/* Centered Content - Direct on Page (No Card) */}
      <div className="flex flex-col items-center max-w-md w-full my-auto z-10">
        
        {/* Exact Vector Illustration from Design */}
        <div className="mb-6 relative flex items-center justify-center">
          <svg
            viewBox="0 0 42 43"
            className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[0_12px_24px_rgba(240,44,70,0.3)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_9_2)">
              <path
                d="M10 8.5L17 11.4L23.1 28.4L17.8 31.6L12.1 27.3L10 8.5Z"
                fill="#C52239"
                strokeWidth="0.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="#29282B"
              />
              <path
                d="M9.99995 8.5L17 11.4L11.5 31.8L3.19995 27.7L9.99995 8.5Z"
                fill="#F02C46"
                strokeWidth="0.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="#29282B"
              />
              <path
                d="M6.09985 25.8L10.0999 12.2L13.8999 13.9"
                strokeWidth="0.65"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="#29282B"
              />
              <path
                d="M13.3999 28.6L17.1999 16.9L20.4999 28.8L17.7999 30.2L15.9999 24.7L14.4999 29.2L13.3999 28.6Z"
                fill="#29282B"
                strokeWidth="0.55"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="#29282B"
              />
              <path
                d="M11.2 31.7L25.5 25.4L39.7 31.7V34.6L25.5 41L11.2 34.6V31.7Z"
                fill="#C52239"
                strokeWidth="0.75"
                strokeLinejoin="round"
                stroke="#29282B"
              />
              <path
                d="M11.2 31.7L25.5 25.4L39.7 31.7L25.5 38.2L11.2 31.7Z"
                fill="#F02C46"
                strokeWidth="0.75"
                strokeLinejoin="round"
                stroke="#29282B"
              />
              <path
                d="M25.5 38.2V41"
                strokeWidth="0.65"
                strokeLinejoin="round"
                stroke="#29282B"
              />
              <path
                d="M23.3999 5.10001C24.9333 4.10001 26.3666 4.10001 27.6999 5.10001L33.7999 30.5C34.6999 34.1 16.9999 34.1 17.6999 30.5L23.3999 5.10001Z"
                fill="#F02C46"
                strokeWidth="0.75"
                strokeLinejoin="round"
                stroke="#29282B"
              />
              <path
                d="M21.7999 12.3C24.3333 13.2333 26.8666 13.2333 29.4 12.3L30.6 17.3C27.2666 18.5 23.9666 18.5 20.7 17.3L21.7999 12.3Z"
                fill="white"
                strokeWidth="0.6"
                strokeLinejoin="round"
                stroke="#29282B"
              />
              <path
                d="M19.5999 22.2C23.6666 23.6667 27.7332 23.6667 31.7999 22.2L32.9999 27.3C28.1332 29.1667 23.2666 29.1667 18.3999 27.3L19.5999 22.2Z"
                fill="white"
                strokeWidth="0.6"
                strokeLinejoin="round"
                stroke="#29282B"
              />
              <path
                d="M23.3999 5.1C23.4999 3.8 27.3999 3.8 27.6999 5.1L27.9999 6.4C27.0999 7.4 23.9999 7.4 23.0999 6.4L23.3999 5.1Z"
                fill="#29282B"
                strokeWidth="0.6"
                strokeLinejoin="round"
                stroke="#29282B"
              />
            </g>
            <defs>
              <clipPath id="clip0_9_2">
                <rect width="42" height="43" fill="white" />
              </clipPath>
            </defs>
          </svg>
        </div>

        {/* Title in Poppins SemiBold */}
        <h1 className="font-poppins font-semibold text-2xl sm:text-3xl tracking-tight text-white mb-2">
          Site is Under maintenance
        </h1>

        {/* Subtitle in Poppins Regular */}
        <p className="font-poppins font-normal text-gray-400 text-xs sm:text-sm max-w-sm leading-relaxed mb-6">
          You can still reach us at our social media accounts
        </p>

        {/* Social Media Circular Buttons */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <a
            href="https://discord.gg/y4EesD87se"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full border border-gray-700/80 hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="Discord"
          >
            <FaDiscord className="w-4 h-4" />
          </a>
          <a
            href="https://github.com/sblrrsdi13"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full border border-gray-700/80 hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="GitHub"
          >
            <FaGithub className="w-4 h-4" />
          </a>
          <a
            href="https://www.tiktok.com/@sblrrsdi"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full border border-gray-700/80 hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="TikTok"
          >
            <FaTiktok className="w-4 h-4" />
          </a>
          <a
            href="https://www.instagram.com/_sblrrsdi"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full border border-gray-700/80 hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="Instagram"
          >
            <FaInstagram className="w-4 h-4" />
          </a>
          <a
            href="https://www.linkedin.com/in/sabilarrusdi"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full border border-gray-700/80 hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="LinkedIn"
          >
            <FaLinkedin className="w-4 h-4" />
          </a>
        </div>

        {/* Subtle Status & Reconnect Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-xs text-gray-400 pt-3 border-t border-gray-800/60 w-full">
          <div className="flex items-center gap-2 font-mono">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>
              {countdown > 0 ? `Memeriksa otomatis dalam ${countdown}d` : "Memeriksa..."}
            </span>
            {mounted && lastChecked && (
              <span className="text-gray-500 hidden sm:inline" suppressHydrationWarning>
                ({lastChecked.toLocaleTimeString()})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onRetry()}
              disabled={isChecking}
              className="px-3 py-1 rounded-lg border border-gray-800 bg-[#171920] hover:bg-[#20232D] text-gray-300 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isChecking ? "animate-spin" : ""}`} />
              <span>{isChecking ? "Memeriksa..." : "Coba Sambungkan"}</span>
            </button>
            {onBypass && (
              <button
                onClick={onBypass}
                className="px-2 py-1 text-gray-500 hover:text-gray-300 transition-colors cursor-pointer text-xs"
              >
                Abaikan
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Footer Branding */}
      <footer className="mt-auto pt-6 text-center text-xs text-gray-600" suppressHydrationWarning>
        &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
      </footer>
    </div>
  );
}
