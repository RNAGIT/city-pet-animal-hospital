"use client";
import { useState } from "react";
import Link from "next/link";
import { Heart, Mail, Lock, Eye, EyeOff, ArrowLeft, CheckCircle } from "lucide-react";
import Head from "next/head";

export default function ForgotPasswordPage() {
  return (
    <>
      <Head>
        <title>Forgot Password - City Pet Animal Hospital</title>
        <meta name="description" content="Reset your password for your City Pet Animal Hospital account. Secure and easy password recovery process." />
        <meta name="keywords" content="forgot password, password reset, account recovery, veterinary login help" />
      </Head>
      <ForgotPasswordContent />
    </>
  );
}

function ForgotPasswordContent() {
  const [step, setStep] = useState("email"); // "email" or "password"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);

  const validatePassword = (password) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    return {
      isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar,
      minLength: password.length >= minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar,
    };
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, action: "check" }),
      });

      const data = await response.json();

      if (response.ok) {
        setEmailVerified(true);
        setStep("password");
        setMessage("Email verified! Please enter your new password.");
      } else {
        setError(data.error || "No account found with this email address.");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    setError("");

    const validation = validatePassword(password);

    if (!validation.isValid) {
      setError("Password must meet all requirements.");
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          action: "reset",
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Password reset successfully! You can now login with your new password.");
        setTimeout(() => {
          window.location.href = "/login";
        }, 2000);
      } else {
        setError(data.error || "An error occurred. Please try again.");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const passwordValidation = validatePassword(password);

  return (
    <div className="min-h-screen bg-[#F9F7F4] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link href="/" className="flex items-center justify-center space-x-2 mb-4">
            <Heart className="h-8 w-8 text-[#6D9886]" />
            <span className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet</span>
          </Link>
          <h2 className="text-3xl font-bold text-[#1C1C1C] font-['Poppins']">
            {step === "email" ? "Forgot Password" : "Reset Password"}
          </h2>
          <p className="mt-2 text-[#666666] font-['Roboto']">
            {step === "email" 
              ? "Enter your email address to reset your password."
              : `Enter your new password for ${email}`
            }
          </p>
        </div>

        {step === "email" ? (
          <form onSubmit={handleEmailSubmit} className="space-y-6">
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
                  required
                  className="w-full pl-12 pr-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-100 text-red-800 rounded-xl text-sm font-['Roboto']">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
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
        ) : (
          <form onSubmit={handlePasswordSubmit} className="space-y-6">
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#666666]" />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-12 pr-12 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#666666] hover:text-[#333333]"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              
              {/* Password Requirements */}
              <div className="mt-2 space-y-1">
                <p className="text-xs font-semibold text-[#1C1C1C] font-['Poppins']">Password Requirements:</p>
                <div className="text-xs space-y-1 font-['Roboto']">
                  <div className={`flex items-center space-x-1 ${passwordValidation.minLength ? 'text-green-600' : 'text-red-600'}`}>
                    <span>{passwordValidation.minLength ? '✓' : '✗'}</span>
                    <span>At least 8 characters</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${passwordValidation.hasUpperCase ? 'text-green-600' : 'text-red-600'}`}>
                    <span>{passwordValidation.hasUpperCase ? '✓' : '✗'}</span>
                    <span>One uppercase letter</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${passwordValidation.hasLowerCase ? 'text-green-600' : 'text-red-600'}`}>
                    <span>{passwordValidation.hasLowerCase ? '✓' : '✗'}</span>
                    <span>One lowercase letter</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${passwordValidation.hasNumbers ? 'text-green-600' : 'text-red-600'}`}>
                    <span>{passwordValidation.hasNumbers ? '✓' : '✗'}</span>
                    <span>One number</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${passwordValidation.hasSpecialChar ? 'text-green-600' : 'text-red-600'}`}>
                    <span>{passwordValidation.hasSpecialChar ? '✓' : '✗'}</span>
                    <span>One special character</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#666666]" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full pl-12 pr-12 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                  placeholder="Confirm new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#666666] hover:text-[#333333]"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {message && (
              <div className="p-4 bg-green-100 text-green-800 rounded-xl text-sm font-['Roboto']">
                {message}
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-100 text-red-800 rounded-xl text-sm font-['Roboto']">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Resetting...
                </>
              ) : (
                "Reset Password"
              )}
            </button>
          </form>
        )}

        <div className="text-center">
          {step === "password" && (
            <button
              onClick={() => {
                setStep("email");
                setError("");
                setMessage("");
              }}
              className="flex items-center justify-center space-x-2 text-[#6D9886] hover:text-[#5a8070] font-medium mb-4"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Email</span>
            </button>
          )}
          <Link
            href="/login"
            className="flex items-center justify-center space-x-2 text-[#6D9886] hover:text-[#5a8070] font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}