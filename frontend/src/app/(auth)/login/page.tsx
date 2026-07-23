"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await signIn.email({
        email,
        password,
      });

      if (error) {
        toast.error(error.message || "Failed to sign in");
        return;
      }

      toast.success("Signed in successfully");
      const role = (data?.user as any)?.role;
      if (role === "ADMIN" || role === "SUPER_ADMIN") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto px-4 sm:px-0">
      <h1 className="text-[32px] font-extrabold text-white text-center mb-8 drop-shadow-md">
        Login to GG AudioHub
      </h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Input
            id="email"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
            className="w-full h-[46px] bg-[#2B2E36] border-[#4F545C] text-white placeholder:text-gray-300 rounded-md focus-visible:ring-1 focus-visible:ring-white/50 text-[15px] px-4"
          />
        </div>
        
        <div>
          <Input
            id="password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
            className="w-full h-[46px] bg-[#2B2E36] border-[#4F545C] text-white placeholder:text-gray-300 rounded-md focus-visible:ring-1 focus-visible:ring-white/50 text-[15px] px-4"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-[46px] bg-[#2B2E36] border border-[#4F545C] hover:bg-[#343741] text-gray-200 hover:text-white rounded-md font-semibold text-[15px] transition-colors disabled:opacity-50 mt-2"
        >
          {isLoading ? "Logging In..." : "Log In"}
        </button>
      </form>


      <div className="text-center mt-6">
        <Link href="/register" className="text-[14px] text-gray-400 hover:text-white transition-colors">
          Don't have an account? Sign up
        </Link>
      </div>
    </div>
  );
}
