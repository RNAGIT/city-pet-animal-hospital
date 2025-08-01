"use client";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Users } from "lucide-react";
import { useEffect, useState } from "react";

export default function ProfileNavIcon() {
  const { data: session, status } = useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't render anything until the component is mounted on the client
  if (!mounted) {
    return (
      <div className="flex items-center space-x-4">
        <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-4">
      {status === "loading" ? (
        <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
      ) : session?.user ? (
        <Link href="/profile" className="text-[#333333] hover:text-[#6D9886] transition-colors">
          <Users className="h-6 w-6" />
        </Link>
      ) : (
        <>
          <Link href="/login" className="text-[#333333] hover:text-[#6D9886] transition-colors">
            Login
          </Link>
          <Link
            href="/signup"
            className="bg-[#6D9886] text-white px-4 py-2 rounded-lg hover:bg-[#5a8070] transition-all transform hover:-translate-y-0.5"
          >
            Sign Up
          </Link>
        </>
      )}
    </div>
  );
}