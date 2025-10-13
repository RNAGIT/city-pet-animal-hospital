"use client";
import { SessionProvider } from "next-auth/react";
import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Eye, EyeOff, Mail, Lock } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import Head from "next/head";

export default function LoginPageWrapper() {
  return (
    <SessionProvider>
      <Head>
        <title>Login - City Pet Animal Hospital</title>
        <meta name="description" content="Login to your City Pet Animal Hospital account to access your profile, manage adoptions, and view donation history." />
        <meta name="keywords" content="login, user account, pet hospital login, veterinary login" />
      </Head>
      <Suspense fallback={<LoginPageSkeleton />}>
        <LoginPage />
      </Suspense>
    </SessionProvider>
  );
}

function LoginPageSkeleton() {
  return (
    <div className="min-h-screen bg-[#F9F7F4] flex">
      <div className="w-full lg:w-2/5 flex items-center justify-center p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-300 rounded"></div>
        </div>
      </div>
      <div className="hidden lg:block lg:w-3/5 relative">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-pulse bg-gray-300"
        ></div>
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#6D9886] to-[#5a8070] opacity-80"></div>
        {/* Loading Content */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-pulse text-center">
            <div className="h-8 bg-white bg-opacity-30 rounded w-64 mb-4 mx-auto"></div>
            <div className="h-4 bg-white bg-opacity-20 rounded w-48 mb-8 mx-auto"></div>
            <div className="grid grid-cols-3 gap-8">
              <div className="h-16 bg-white bg-opacity-20 rounded"></div>
              <div className="h-16 bg-white bg-opacity-20 rounded"></div>
              <div className="h-16 bg-white bg-opacity-20 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");

  // Handle redirect after authentication
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      console.log("User authenticated, role:", session.user.role);
      console.log("Current URL params:", { redirect });
      
      // Immediate redirect for authenticated users
      const performRedirect = () => {
        // Always redirect admin users to dashboard, ignoring callback URLs
        if (session.user.role === "admin" || session.user.role === "superAdmin") {
          console.log("Redirecting admin directly to dashboard");
          router.replace("/admin/dashboard");
        } else {
          console.log("Redirecting regular user to:", redirect);
          // Redirect to home with a full page reload to ensure popup appears
          window.location.href = redirect !== "/" ? redirect : "/";
        }
      };
      
      // Small delay to ensure DOM is ready
      const redirectTimer = setTimeout(performRedirect, 100);
      return () => clearTimeout(redirectTimer);
    }
  }, [status, session, redirect, router]);

  // Fallback: Clear loading state if redirect doesn't happen
  useEffect(() => {
    if (isLoading) {
      const fallbackTimer = setTimeout(() => {
        console.log("Fallback: clearing loading state");
        setIsLoading(false);
      }, 5000); // 5 second timeout

      return () => clearTimeout(fallbackTimer);
    }
  }, [isLoading]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!validateForm()) {
      setIsLoading(false);
      return;
    }

    try {
      // Use redirect: false so we can handle the response
      const result = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      console.log("signIn result:", result);

      if (result?.error) {
        setErrors({ 
          general: result.error.includes("Database authentication failed") 
            ? "Unable to connect to the database. Please try again later or contact support."
            : result.error 
        });
        setIsLoading(false);
      } else if (result?.ok) {
        // Login successful, the useEffect will handle the redirect
        console.log("Login successful, waiting for session update");
        // Keep loading state until redirect happens
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F4] flex">
      <div className="w-full lg:w-2/5 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center space-x-2">
              <Heart className="h-10 w-10 text-[#6D9886]" />
              <span className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet Animal Hospital</span>
            </Link>
          </div>
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#1C1C1C] mb-2 font-['Poppins']">Welcome Back</h1>
            <p className="text-[#666666] font-['Roboto']">Sign in to your account to continue</p>
          </div>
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
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:outline-none transition-all font-['Roboto'] ${
                    errors.email
                      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                      : "border-[#E5E5E5] focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20"
                  }`}
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-500 animate-fade-in font-['Roboto']">{errors.email}</p>
              )}
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#666666]" />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full pl-12 pr-12 py-3 border rounded-xl focus:outline-none transition-all font-['Roboto'] ${
                    errors.password
                      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                      : "border-[#E5E5E5] focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20"
                  }`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#666666] hover:text-[#6D9886] transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-500 animate-fade-in font-['Roboto']">{errors.password}</p>
              )}
              {errors.general && (
                <p className="mt-1 text-sm text-red-500 animate-fade-in font-['Roboto']">{errors.general}</p>
              )}
              {error && (
                <p className="mt-1 text-sm text-red-500 animate-fade-in font-['Roboto']">{error}</p>
              )}
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleInputChange}
                  className="mr-2 text-[#6D9886] focus:ring-[#6D9886] rounded"
                />
                <span className="text-sm text-[#333333] font-['Roboto']">Remember me</span>
              </label>
              <Link href="/forgot-password" className="text-sm text-[#6D9886] hover:text-[#5a8070] font-['Roboto']">
                Forgot password?
              </Link>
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
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
          <div className="mt-6 text-center">
            <Link href="/" className="text-[#666666] hover:text-[#6D9886] text-sm font-['Roboto']">
              Continue as guest
            </Link>
          </div>
          <div className="mt-8 text-center">
            <p className="text-[#666666] font-['Roboto']">
              Don't have an account?{" "}
              <Link href="/signup" className="text-[#6D9886] hover:text-[#5a8070] font-semibold">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
      <div className="hidden lg:block lg:w-3/5 relative">
        {/* Background Image using Next.js Image for optimization */}
        <div className="absolute inset-0">
          <Image
            src="/login.png"
            alt="Pet care login background"
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1024px) 0px, 60vw"
          />
        </div>
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#6D9886] to-[#5a8070] opacity-80"></div>
        {/* Content Overlay */}
        <div className="absolute inset-0 flex items-center justify-center text-white text-center p-12 z-10">
          <div>
            <h2 className="text-4xl font-bold mb-6 font-['Poppins']">Welcome to PetCare Hub</h2>
            <p className="text-xl mb-8 font-['Roboto']">
              Join our community of pet lovers and help us connect hearts while saving lives.
            </p>
            <div className="grid grid-cols-3 gap-8 text-center">
              <div>
                <div className="text-3xl font-bold mb-2 font-['Poppins']">500+</div>
                <div className="text-sm font-['Roboto']">Pets Adopted</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-2 font-['Poppins']">50+</div>
                <div className="text-sm font-['Roboto']">Staff Members</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-2 font-['Poppins']">24/7</div>
                <div className="text-sm font-['Roboto']">Emergency Care</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}