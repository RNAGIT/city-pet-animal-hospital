// app/signup/page.js
"use client";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Eye, EyeOff, Mail, Lock, User, Phone, Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import Head from "next/head";

export default function SignupPageWrapper() {
  return (
    <SessionProvider>
      <Head>
        <title>Sign Up - City Pet Animal Hospital</title>
        <meta name="description" content="Create your account at City Pet Animal Hospital to adopt pets, make donations, and access exclusive services." />
        <meta name="keywords" content="sign up, create account, pet adoption account, veterinary registration" />
      </Head>
      <SignupPage />
    </SessionProvider>
  );
}

function SignupPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const router = useRouter();

  const passwordRequirements = [
    { text: "At least 8 characters", test: (pwd) => pwd.length >= 8 },
    { text: "One uppercase letter", test: (pwd) => /[A-Z]/.test(pwd) },
    { text: "One lowercase letter", test: (pwd) => /[a-z]/.test(pwd) },
    { text: "One number", test: (pwd) => /\d/.test(pwd) },
    { text: "One special character", test: (pwd) => /[!@#$%^&*(),.?":{}|<>]/.test(pwd) },
  ];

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

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = "Name must be at least 2 characters";
    }
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else {
      const failedRequirements = passwordRequirements.filter((req) => !req.test(formData.password));
      if (failedRequirements.length > 0) {
        newErrors.password = "Password doesn't meet all requirements";
      }
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords don't match";
    }
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = "You must agree to the terms and conditions";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handlePrevStep = () => {
    if (currentStep === 2) {
      setCurrentStep(1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrors({ general: data.error || "Failed to create account" });
        setIsLoading(false);
        return;
      }
      setCurrentStep(3);
    } catch (err) {
      setErrors({ general: "An error occurred. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = () => {
    const passedRequirements = passwordRequirements.filter((req) => req.test(formData.password)).length;
    if (passedRequirements === 0) return { strength: 0, label: "", color: "" };
    if (passedRequirements <= 2) return { strength: 25, label: "Weak", color: "bg-red-500" };
    if (passedRequirements <= 3) return { strength: 50, label: "Fair", color: "bg-yellow-500" };
    if (passedRequirements <= 4) return { strength: 75, label: "Good", color: "bg-blue-500" };
    return { strength: 100, label: "Strong", color: "bg-green-500" };
  };

  if (currentStep === 3) {
    return (
      <div className="min-h-screen bg-[#F9F7F4] flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center">
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="h-10 w-10 text-green-500" />
            </div>
            <h1 className="text-3xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Welcome to City Pet Animal Hospital!</h1>
            <p className="text-[#666666] mb-6 font-['Roboto']">
              Your account has been created successfully. We've sent a verification email to {formData.email}.
            </p>
            <div className="space-y-4">
              <Link
                href="/login"
                className="block w-full bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all"
              >
                Sign In to Your Account
              </Link>
              <Link
                href="/"
                className="block w-full border-2 border-[#6D9886] text-[#6D9886] py-3 rounded-xl font-semibold hover:bg-[#6D9886] hover:text-white transition-all"
              >
                Continue to Homepage
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
          <div className="mb-8">
            <div className="flex items-center justify-center space-x-4">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  currentStep >= 1 ? "bg-[#6D9886] text-white" : "bg-[#E5E5E5] text-[#666666]"
                }`}
              >
                1
              </div>
              <div className={`w-16 h-1 ${currentStep >= 2 ? "bg-[#6D9886]" : "bg-[#E5E5E5]"}`}></div>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  currentStep >= 2 ? "bg-[#6D9886] text-white" : "bg-[#E5E5E5] text-[#666666]"
                }`}
              >
                2
              </div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-[#666666] font-['Roboto']">
              <span>Basic Info</span>
              <span>Security</span>
            </div>
          </div>
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#1C1C1C] mb-2 font-['Poppins']">Create Account</h1>
            <p className="text-[#666666] font-['Roboto']">
              {currentStep === 1
                ? "Let's get started with your basic information"
                : "Set up your password and preferences"}
            </p>
          </div>
          {currentStep === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleNextStep();
              }}
              className="space-y-6"
            >
              <div>
                <label htmlFor="fullName" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#666666]" />
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:outline-none transition-all font-['Roboto'] ${
                      errors.fullName
                        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-[#E5E5E5] focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20"
                    }`}
                    placeholder="Enter your full name"
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1 text-sm text-red-500 animate-fade-in font-['Roboto']">{errors.fullName}</p>
                )}
              </div>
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
                <label htmlFor="phone" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                  Phone Number <span className="text-[#666666] font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#666666]" />
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full pl-12 pr-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                    placeholder="Enter your phone number"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-0.5"
              >
                Continue
              </button>
            </form>
          )}
          {currentStep === 2 && (
            <form onSubmit={handleSubmit} className="space-y-6">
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
                    placeholder="Create a strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#666666] hover:text-[#6D9886] transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {formData.password && (
                  <div className="mt-2">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="flex-1 bg-[#E5E5E5] rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrength().color}`}
                          style={{ width: `${getPasswordStrength().strength}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold font-['Roboto']">{getPasswordStrength().label}</span>
                    </div>
                    <div className="space-y-1">
                      {passwordRequirements.map((req, index) => (
                        <div key={index} className="flex items-center space-x-2 text-xs font-['Roboto']">
                          {req.test(formData.password) ? (
                            <Check className="h-3 w-3 text-green-500" />
                          ) : (
                            <X className="h-3 w-3 text-red-500" />
                          )}
                          <span className={req.test(formData.password) ? "text-green-600" : "text-[#666666]"}>
                            {req.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {errors.password && (
                  <p className="mt-1 text-sm text-red-500 animate-fade-in font-['Roboto']">{errors.password}</p>
                )}
              </div>
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#666666]" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`w-full pl-12 pr-12 py-3 border rounded-xl focus:outline-none transition-all font-['Roboto'] ${
                      errors.confirmPassword
                        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-[#E5E5E5] focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20"
                    }`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#666666] hover:text-[#6D9886] transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-500 animate-fade-in font-['Roboto']">{errors.confirmPassword}</p>
                )}
              </div>
              <div>
                <label className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    name="agreeToTerms"
                    checked={formData.agreeToTerms}
                    onChange={handleInputChange}
                    className="mt-1 text-[#6D9886] focus:ring-[#6D9886] rounded"
                  />
                  <span className="text-sm text-[#333333] font-['Roboto']">
                    I agree to the{" "}
                    <Link href="/terms" className="text-[#6D9886] hover:text-[#5a8070] underline">
                      Terms and Conditions
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="text-[#6D9886] hover:text-[#5a8070] underline">
                      Privacy Policy
                    </Link>
                  </span>
                </label>
                {errors.agreeToTerms && (
                  <p className="mt-1 text-sm text-red-500 animate-fade-in font-['Roboto']">{errors.agreeToTerms}</p>
                )}
              </div>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="flex-1 border-2 border-[#6D9886] text-[#6D9886] py-3 rounded-xl font-semibold hover:bg-[#6D9886] hover:text-white transition-all"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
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
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </button>
              </div>
            </form>
          )}
          {errors.general && (
            <p className="mt-4 text-sm text-red-500 animate-fade-in font-['Roboto']">{errors.general}</p>
          )}
          <div className="mt-8 text-center">
            <p className="text-[#666666] font-['Roboto']">
              Already have an account?{" "}
              <Link href="/login" className="text-[#6D9886] hover:text-[#5a8070] font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
      <div className="hidden lg:block lg:w-3/5 relative">
        <Image
          src="/signup.png?height=800&width=600"
          alt="Pets being adopted by happy families"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#6D9886] to-[#5a8070] opacity-80"></div>
        <div className="absolute inset-0 flex items-center justify-center text-white text-center p-12">
          <div>
            <h2 className="text-4xl font-bold mb-6 font-['Poppins']">Join Our Community</h2>
            <p className="text-xl mb-8 font-['Roboto']">
              Create an account to adopt pets, schedule appointments, and be part of our mission to save lives.
            </p>
            <div className="grid grid-cols-2 gap-8 text-center">
              <div>
                <div className="text-3xl font-bold mb-2 font-['Poppins']">Easy</div>
                <div className="text-sm font-['Roboto']">Adoption Process</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-2 font-['Poppins']">24/7</div>
                <div className="text-sm font-['Roboto']">Support</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}