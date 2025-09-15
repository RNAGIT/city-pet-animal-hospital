"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AdminProtected({ children }) {
  const { data: session, status, update } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/login");
      return;
    }

    if (session.user.role !== "superAdmin" && session.user.role !== "admin") {
      router.push("/");
      return;
    }
  }, [session, status, router]);

  // Refresh session when component becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && session) {
        update();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [session, update]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-300 rounded"></div>
        </div>
      </div>
    );
  }

  if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
    return null;
  }

  return children;
} 