"use client";

import { MaintenanceScreen } from "@/components/maintenance-screen";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function MaintenancePage() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  useEffect(() => {
    setLastChecked(new Date());
  }, []);

  const handleRetry = async () => {
    setIsChecking(true);
    setLastChecked(new Date());
    try {
      const res = await fetch("/api/v1/health", {
        headers: { "ngrok-skip-browser-warning": "1" },
      });
      if (res.ok) {
        const text = await res.text();
        if (!text.includes("<!DOCTYPE") && !text.includes("ERR_NGROK_")) {
          router.push("/dashboard");
          return true;
        }
      }
      return false;
    } catch {
      return false;
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <MaintenanceScreen
      onRetry={handleRetry}
      isChecking={isChecking}
      countdown={0}
      lastChecked={lastChecked}
    />
  );
}
