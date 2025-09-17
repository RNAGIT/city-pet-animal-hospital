"use client";
import { useSession } from "next-auth/react";
import { useEffect, useCallback } from "react";

export function useSessionRefresh() {
  const { data: session, status, update } = useSession();

  const refreshSession = useCallback(async () => {
    try {
      await update();
    } catch (error) {
      console.error("Failed to refresh session:", error);
    }
  }, [update]);

  useEffect(() => {
    // Refresh session when the page becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshSession();
      }
    };

    // Refresh session when the window gains focus
    const handleWindowFocus = () => {
      refreshSession();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [refreshSession]);

  return {
    session,
    status,
    refreshSession
  };
}
