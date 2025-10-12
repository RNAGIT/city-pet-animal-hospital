"use client";
import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Check, Heart } from "lucide-react";
import Head from "next/head";

function Verify() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  // Use useEffect instead of useLayoutEffect to avoid SSR warning
  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
      console.log("Email set from query:", decodeURIComponent(emailParam));
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    setMessage("");

    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await response.json();
      if (!response.ok) {
        console.error("Verify API error:", data);
        setErrors({ general: data.error || "Failed to verify email" });
        setIsLoading(false);
        return;
      }
      console.log("Verification successful:", email);
      setMessage("Email verified! Redirecting to login...");
      setTimeout(() => {
        console.log("Redirecting to /login");
        router.push("/login");
      }, 2000);
    } catch (err) {
      console.error("Verify fetch error:", err);
      setErrors({ general: "An error occurred. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      const response = await fetch("/api/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (response.ok) {
        console.log("Resend successful:", email);
        setMessage("Verification code resent. Check your email.");
      } else {
        console.error("Resend API error:", data);
        setErrors({ general: data.error || "Failed to resend code" });
      }
    } catch (err) {
      console.error("Resend fetch error:", err);
      setErrors({ general: "An error occurred. Please try again." });
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F4] flex items-center justify-center p-8">
      <Head>
        <title>Verify Email - City Pet Animal Hospital</title>
        <meta name="description" content="Verify your email to activate your City Pet Animal Hospital account." />
      </Head>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2">
            <Heart className="h-10 w-10 text-[#6D9886]" />
            <span className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet Animal Hospital</span>
          </Link>
        </div>
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <h1 className="text-3xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Verify Your Email</h1>
          <p className="text-[#666666] mb-6 font-['Roboto']">
            We sent a 6-digit code to your email. It expires in 5 minutes. Enter it below.
          </p>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#666666]" />
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:outline-none transition-all font-['Roboto'] ${
                    errors.email
                      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                      : "border-[#E5E5E5] focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20"
                  }`}
                  placeholder="Enter your email"
                />
              </div>
            </div>
            <div>
              <label htmlFor="code" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                Verification Code
              </label>
              <div className="relative">
                <Check className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#666666]" />
                <input
                  type="text"
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:outline-none transition-all font-['Roboto'] ${
                    errors.code
                      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                      : "border-[#E5E5E5] focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20"
                  }`}
                  placeholder="Enter 6-digit code"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Verifying...
                </>
              ) : (
                "Verify Email"
              )}
            </button>
          </form>
          {errors.general && (
            <p className="mt-4 text-sm text-red-500 animate-fade-in font-['Roboto']">{errors.general}</p>
          )}
          {message && (
            <p className="mt-4 text-sm text-green-500 animate-fade-in font-['Roboto']">{message}</p>
          )}
          <div className="mt-8 text-center">
            <p className="text-[#666666] font-['Roboto']">
              Didn’t receive a code?{" "}
              <button
                type="button"
                onClick={handleResend}
                className="text-[#6D9886] hover:text-[#5a8070] font-semibold"
              >
                Resend Code
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Verify />
    </Suspense>
  );
}
