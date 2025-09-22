"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminProtected({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const checkAuth = async () => {
      console.log("AdminProtected - checking auth", {
        status,
        hasSession: !!session,
        userRole: session?.user?.role,
        userEmail: session?.user?.email
      });
      
      if (status === "loading") {
        return;
      }

      if (!session) {
        console.log("AdminProtected - No session, redirecting to login");
        if (isMounted) {
          router.replace("/login");
        }
        return;
      }

      const userRole = session.user?.role;
      const isAdmin = userRole === "superAdmin" || userRole === "admin";
      
      if (!isAdmin) {
        console.log("AdminProtected - Not admin role:", userRole);
        if (isMounted) {
          router.replace("/");
        }
        return;
      }

      console.log("AdminProtected - Access granted for:", session.user.email, "role:", userRole);
      if (isMounted) {
        setIsAuthorized(true);
        setIsChecking(false);
      }
    };

    checkAuth();
    
    return () => {
      isMounted = false;
    };
  }, [session, status, router]);

  if (isChecking || status === "loading") {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-300 rounded"></div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return children;
} 