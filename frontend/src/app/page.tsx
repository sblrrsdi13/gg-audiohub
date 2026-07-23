"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { AudioWaveform, FileAudio, UploadCloud, Link as LinkIcon, Database, LayoutDashboard, FileText, Settings, PlayCircle, X } from "lucide-react";
import { FaTiktok, FaLinkedin, FaInstagram, FaDiscord, FaGithub } from "react-icons/fa6";
import { useSession } from "@/lib/auth-client";

export default function Home() {
  const { data: session, isPending } = useSession();
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  return (
    <div suppressHydrationWarning className="min-h-screen bg-black text-white flex flex-col font-sans overflow-x-hidden selection:bg-white/20 selection:text-white">
      
      {/* Top Banner */}
      {showBanner && (
        <div className="w-full bg-[#1A1C23] py-2 px-4 flex justify-center items-center text-sm text-gray-300 relative">
          <div className="flex items-center gap-2 pr-8">
            <Image src="/GG-AudioHub.svg" alt="GG AudioHub Logo" width={16} height={16} className="text-white" />
            <span className="font-semibold text-white">GG AudioHub is now live.</span>
            <span>Upload and bypass Audio Roblox for your game</span>
            {mounted && (
              <Link href={session ? "/dashboard" : "/register"} className="text-white font-semibold underline underline-offset-2 ml-2 hover:text-gray-300">
                Try it out
              </Link>
            )}
          </div>
          <button 
            onClick={() => setShowBanner(false)}
            className="absolute right-4 text-gray-400 hover:text-white transition-colors"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navbar */}
      <header className="w-full sticky top-0 z-50 bg-black/80 backdrop-blur-lg border-b border-white/10">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/GG-AudioHub.svg" alt="GG AudioHub Logo" width={24} height={24} className="text-white" />
            <span className="font-bold text-xl tracking-tight">GG AudioHub</span>
          </div>
          
          <nav className="flex items-center gap-6">
            <Link href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors hidden md:block">Documentation</Link>
            <Link href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors hidden md:block">Pricing</Link>
            {mounted && !isPending && (
              <>
                {session ? (
                  <Link 
                    href="/dashboard"
                    className="text-sm font-medium text-white hover:text-gray-300 transition-colors"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link 
                      href="/login"
                      className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
                    >
                      Sign In
                    </Link>
                    <Link 
                      href="/register"
                      className="text-sm font-medium text-white hover:text-gray-300 transition-colors"
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center w-full">
        
        {/* Hero Section */}
        <section className="w-full pt-32 pb-24 flex flex-col items-center justify-center text-center px-4 relative min-h-[80vh]">
          {/* Backdrop Image */}
          <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
            <Image 
              src="/back_drop.webp" 
              alt="Backdrop" 
              fill 
              priority
              className="object-cover object-top opacity-100" 
            />
            {/* Gradient mask to blend the bottom of the image into the black background */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black" />
          </div>

          {/* Subtle glow behind hero */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-500/10 blur-[120px] rounded-[100%] pointer-events-none z-0" />
          
          <motion.h1 
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6 max-w-4xl relative z-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            Upload audio to Roblox, <br className="hidden md:block" /> seamlessly
          </motion.h1>
          
          <motion.p 
            className="text-lg md:text-xl text-gray-300 max-w-2xl mb-10 font-light relative z-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            Everything you need to bypass audio limits, automatically split long tracks, and manage your Roblox audio library from any source.
          </motion.p>
          
          <motion.div
            className="relative z-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {mounted ? (
              <Link 
                href={session ? "/dashboard" : "/register"}
                className="bg-white text-black px-8 py-3.5 rounded-sm font-bold text-sm hover:bg-gray-200 transition-colors inline-block"
              >
                {session ? "Go to Dashboard" : "Start Uploading"}
              </Link>
            ) : (
              <div className="bg-white/90 text-transparent px-8 py-3.5 rounded-sm font-bold text-sm inline-block select-none animate-pulse">
                Start Uploading
              </div>
            )}
          </motion.div>
        </section>

        {/* Card Showcase (Powering Roblox experiences) */}
        <section className="w-full py-16 px-4 bg-black relative">
          <div className="text-center mb-10">
            <h2 className="text-gray-400 text-sm font-semibold tracking-wide uppercase">Powering your Roblox experiences</h2>
          </div>
          
          <div className="container mx-auto max-w-6xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                "1728081943_125353838633696_1757517230437.png",
                "1728081943_132416896984102_1771267465265.png",
                "1728081943_132416896984102_1771444641486.png",
                "1728081943_132416896984102_1772383739769.png",
                "RobloxScreenShot20250821_001446528.png",
                "RobloxScreenShot20251012_221205479.png",
                "RobloxScreenShot20251013_194231971.png",
                "RobloxScreenShot20251016_014045003.png"
              ].map((img, i) => (
                <div key={i} className="aspect-video bg-[#111216] border border-white/10 rounded-md relative overflow-hidden opacity-50 hover:opacity-100 transition-opacity duration-300">
                  <Image
                    src={`/Showcase_Img/${img}`}
                    alt={`Roblox Showcase ${i + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Staggered Features Section */}
        <section className="w-full py-32 px-4 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-blue-600/5 blur-[150px] rounded-[100%] pointer-events-none" />
          
          <div className="text-center mb-20 relative z-10">
            <h2 className="text-4xl font-bold tracking-tight">Everything you need to get started</h2>
          </div>

          <div className="container mx-auto max-w-5xl relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              
              {/* Card 1 (Left aligned) */}
              <motion.div 
                className="col-span-1 md:mt-0"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <div className="bg-[#111216] border border-white/10 p-8 h-full rounded-md hover:border-white/20 transition-colors">
                  <h3 className="text-blue-500 font-bold text-xl mb-3 flex items-center gap-2">
                    Auto-Splitting
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Roblox limits audio uploads to short durations. We automatically split any long audio file into seamless 6-minute chunks and upload them all at once.
                  </p>
                </div>
              </motion.div>

              {/* Card 2 (Center, pushed down) */}
              <motion.div 
                className="col-span-1 md:mt-32"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <div className="bg-[#111216] border border-white/10 p-8 h-full rounded-md hover:border-white/20 transition-colors">
                  <h3 className="text-blue-500 font-bold text-xl mb-3 flex items-center gap-2">
                    Direct Upload
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Connect your Roblox Open Cloud API key once. Our servers will handle the heavy lifting, processing and uploading audio directly to your inventory in the background.
                  </p>
                </div>
              </motion.div>

              {/* Card 3 (Right aligned, slightly pushed down) */}
              <motion.div 
                className="col-span-1 md:mt-16"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <div className="bg-[#111216] border border-white/10 p-8 h-full rounded-md hover:border-white/20 transition-colors">
                  <h3 className="text-blue-500 font-bold text-xl mb-3 flex items-center gap-2">
                    Any Source
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Don't have the file? Just paste a link from YouTube, TikTok, or SoundCloud. We'll download, convert to OGG, and upload it to Roblox automatically.
                  </p>
                </div>
              </motion.div>
              
            </div>
          </div>
        </section>

        {/* Text Blocks Section */}
        <section className="w-full py-24 px-4">
          <div className="container mx-auto max-w-5xl">
            <div className="flex flex-col gap-32">
              
              <div className="flex flex-col md:flex-row items-center gap-12">
                <div className="flex-1">
                  <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Bypass the 6-minute limit effortlessly</h2>
                  <p className="text-gray-400 text-lg font-light leading-relaxed">
                    Stop manually splitting audio files in Audacity. GG AudioHub's cloud engines process your audio instantly and upload each chunk sequentially to Roblox.
                  </p>
                </div>
                <div className="flex-1 w-full aspect-video border border-white/10 rounded-md relative overflow-hidden bg-[#111216]">
                  <Image
                    src="/bypass_audio_img.webp"
                    alt="Bypass the 6-minute limit automatically"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row-reverse items-center gap-12">
                <div className="flex-1">
                  <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Secure & private by design</h2>
                  <p className="text-gray-400 text-lg font-light leading-relaxed">
                    Your Roblox Open Cloud API keys are encrypted at rest using AES-256-GCM. We never have access to your raw credentials or passwords, keeping your developer account 100% safe.
                  </p>
                </div>
                <div className="flex-1 w-full aspect-[4/3] border border-white/10 rounded-md relative overflow-hidden bg-[#111216]">
                  <Image
                    src="/encrypted_img.webp"
                    alt="AES-256-GCM encryption for API keys"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Discover Resources Grid */}
        <section className="w-full py-24 px-4 bg-black relative">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-blue-500/10 blur-[150px] rounded-[100%] pointer-events-none" />
          
          <div className="text-center mb-16 relative z-10">
            <h2 className="text-2xl font-bold tracking-tight mb-3">Discover all the tools at your fingertips</h2>
            <p className="text-gray-400 text-sm">The ultimate companion for Roblox developers.</p>
          </div>

          <div className="container mx-auto max-w-4xl relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              <Link href={session ? "/dashboard" : "/login"} className="group flex items-start gap-4 p-4">
                <LayoutDashboard className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm group-hover:text-blue-400 transition-colors">Dashboard</h4>
                  <p className="text-xs text-gray-500 mt-1">Manage all your uploaded audio</p>
                </div>
              </Link>
              
              <Link href={session ? "/dashboard/uploads" : "/login"} className="group flex items-start gap-4 p-4">
                <UploadCloud className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm group-hover:text-blue-400 transition-colors">Upload Tool</h4>
                  <p className="text-xs text-gray-500 mt-1">Upload from YouTube or local files</p>
                </div>
              </Link>
              
              <Link href={session ? "/dashboard/accounts" : "/login"} className="group flex items-start gap-4 p-4">
                <Database className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm group-hover:text-blue-400 transition-colors">Roblox Accounts</h4>
                  <p className="text-xs text-gray-500 mt-1">Link your Open Cloud API keys</p>
                </div>
              </Link>

              <Link href="#" className="group flex items-start gap-4 p-4">
                <FileText className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm group-hover:text-blue-400 transition-colors">Documentation</h4>
                  <p className="text-xs text-gray-500 mt-1">Learn how to setup API keys</p>
                </div>
              </Link>

              <Link href="#" className="group flex items-start gap-4 p-4">
                <Settings className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm group-hover:text-blue-400 transition-colors">Settings</h4>
                  <p className="text-xs text-gray-500 mt-1">Manage your GG AudioHub account</p>
                </div>
              </Link>

              <Link href="#" className="group flex items-start gap-4 p-4">
                <PlayCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm group-hover:text-blue-400 transition-colors">Tutorials</h4>
                  <p className="text-xs text-gray-500 mt-1">Video guides and examples</p>
                </div>
              </Link>

            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="w-full py-24 px-4 text-center border-t border-white/10 relative z-10 bg-black">
          <h2 className="text-4xl font-bold tracking-tight mb-8">Unlock your audio library</h2>
          {mounted ? (
            <Link 
              href={session ? "/dashboard" : "/register"}
              className="bg-[#0070F3] text-white px-8 py-3.5 rounded-sm font-semibold text-sm hover:bg-[#0060DF] transition-colors inline-block"
            >
              Start Uploading Now
            </Link>
          ) : (
            <div className="bg-[#0070F3]/80 text-transparent px-8 py-3.5 rounded-sm font-semibold text-sm inline-block select-none animate-pulse">
              Start Uploading Now
            </div>
          )}
        </section>

      </main>

      {/* Footer */}
      <footer className="w-full bg-black border-t border-white/10 pt-16 pb-8 px-6 text-sm text-gray-400 relative z-10">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-16">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <Image src="/GG-AudioHub.svg" alt="GG AudioHub Logo" width={20} height={20} className="text-white" />
                <span className="font-bold text-white text-base">GG AudioHub</span>
              </div>
            </div>
            
            <div>
              <h5 className="font-semibold text-white mb-4">GG AudioHub</h5>
              <ul className="space-y-3">
                <li><Link href="#" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold text-white mb-4">Resources</h5>
              <ul className="space-y-3">
                <li><Link href="#" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">API Reference</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Guides</Link></li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold text-white mb-4">Company</h5>
              <ul className="space-y-3">
                <li><Link href="#" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold text-white mb-4">Connect</h5>
              <ul className="space-y-3">
                <li><Link href="https://discord.gg/y4EesD87se" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Discord</Link></li>
                <li><Link href="https://github.com/sblrrsdi13" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">GitHub</Link></li>
                <li><Link href="https://portofolio-sabilarrusdi.vercel.app" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Portofolio</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/10 gap-4 text-xs font-medium text-gray-400">
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 flex-wrap text-center md:text-left">
              <span className="text-white">© {new Date().getFullYear()} GG AudioHub. All rights reserved.</span>
              <div className="hidden md:block">·</div>
              <div className="flex items-center flex-wrap gap-2 md:gap-4 justify-center md:justify-start">
                <span className="hover:text-white cursor-pointer transition-colors">Terms</span>
                <span>·</span>
                <span className="hover:text-white cursor-pointer transition-colors">Privacy</span>
                <span>·</span>
                <span className="hover:text-white cursor-pointer transition-colors">Support</span>
              </div>
            </div>
            
            <div className="flex items-center gap-5 text-gray-400">
              <a href="https://www.tiktok.com/@sblrrsdi" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="TikTok"><FaTiktok className="w-[18px] h-[18px]" /></a>
              <a href="https://www.linkedin.com/in/sabilarrusdi" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="LinkedIn"><FaLinkedin className="w-[18px] h-[18px]" /></a>
              <a href="https://www.instagram.com/_sblrrsdi" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="Instagram"><FaInstagram className="w-[18px] h-[18px]" /></a>
              <a href="https://discord.gg/y4EesD87se" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="Discord"><FaDiscord className="w-[18px] h-[18px]" /></a>
              <a href="https://github.com/sblrrsdi13" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="GitHub"><FaGithub className="w-[18px] h-[18px]" /></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
