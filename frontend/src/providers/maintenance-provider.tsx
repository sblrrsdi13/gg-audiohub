"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { MaintenanceScreen } from "@/components/maintenance-screen";

interface MaintenanceContextType {
  isOffline: boolean;
  isChecking: boolean;
  checkHealth: () => Promise<boolean>;
  setOfflineManually: (offline: boolean) => void;
}

const MaintenanceContext = createContext<MaintenanceContextType>({
  isOffline: false,
  isChecking: false,
  checkHealth: async () => true,
  setOfflineManually: () => {},
});

export const useMaintenance = () => useContext(MaintenanceContext);

export function MaintenanceProvider({ children }: { children: React.ReactNode }) {
  const [isOffline, setIsOffline] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [bypassed, setBypassed] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  const checkHealth = useCallback(async (): Promise<boolean> => {
    setIsChecking(true);
    setLastChecked(new Date());

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch("/api/v1/health", {
        headers: {
          "ngrok-skip-browser-warning": "1",
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // If status is 502, 503, 504, 500, or ngrok error page
      if (!res.ok) {
        setIsOffline(true);
        return false;
      }

      const text = await res.text();
      // Check if response is HTML (ngrok offline error or gateway page)
      if (text.includes("<!DOCTYPE") || text.includes("ERR_NGROK_") || text.includes("is offline")) {
        setIsOffline(true);
        return false;
      }

      try {
        const json = JSON.parse(text);
        if (json.status === "ok" || (json.success === true && json.data?.status === "ok")) {
          setIsOffline(false);
          return true;
        }
      } catch {
        setIsOffline(true);
        return false;
      }

      setIsOffline(false);
      return true;
    } catch (err) {
      setIsOffline(true);
      return false;
    } finally {
      setIsChecking(false);
    }
  }, []);

  // Listen to global backend-offline events dispatched by apiFetch
  useEffect(() => {
    const handleBackendOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener("backend-offline", handleBackendOffline);
    return () => {
      window.removeEventListener("backend-offline", handleBackendOffline);
    };
  }, []);

  // Initial health check on mount
  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  // Periodic health check and countdown timer when offline
  useEffect(() => {
    if (!isOffline) {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      setCountdown(10);
      return;
    }

    setCountdown(10);

    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          checkHealth();
          return 10;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [isOffline, checkHealth]);

  if (isOffline && !bypassed) {
    return (
      <MaintenanceScreen
        onRetry={checkHealth}
        isChecking={isChecking}
        countdown={countdown}
        lastChecked={lastChecked}
        onBypass={() => setBypassed(true)}
      />
    );
  }

  return (
    <MaintenanceContext.Provider
      value={{
        isOffline,
        isChecking,
        checkHealth,
        setOfflineManually: setIsOffline,
      }}
    >
      {children}
    </MaintenanceContext.Provider>
  );
}

