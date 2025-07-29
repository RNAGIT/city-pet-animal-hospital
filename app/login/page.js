"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Heart, Eye, EyeOff, Mail, Lock } from "lucide-react"

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsLoading(true)

    // Simulate login process
    setTimeout(() => {
      setIsLoading(false)
      // Redirect based on email (simulate different user types)
      if (formData.email.includes("admin")) {
        window.location.href = "/admin/dashboard"
      } else {
        window.location.href = "/"
      }
    }, 2000)
  }

  return (
    <div className="min-h-screen bg-[#F9F7F4] flex">
      {/* Left Side - Form */}
      <div className="w-full lg:w-2/5 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center space-x-2">
              <Heart className="h-10 w-10 text-[#6D9886]" />
              <span className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet Animal Hospital</span>
            </Link>
          </div>

          {/* Welcome Text */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#1C1C1C] mb-2 font-['Poppins']">Welcome Back</h1>
            <p className="text-[#666666] font-['Roboto']">Sign in to your account to continue</p>
          </div>

          {/* Social Login Options */}
          <div className="space-y-3 mb-6">
            <button className="w-full flex items-center justify-center px-4 py-3 border border-[#E5E5E5] rounded-xl hover:bg-[#F6F6F6] transition-all">
              <Image src="/placeholder.svg?height=20&width=20" alt="Google" width={20} height={20} className="mr-3" />
              <span className="font-['Roboto']">Continue with Google</span>
            </button>
            <button className="w-full flex items-center justify-center px-4 py-3 border border-[#E5E5E5] rounded-xl hover:bg-[#F6F6F6] transition-all">
              <Image src="/placeholder.svg?height=20&width=20" alt="Facebook" width={20} height={20} className="mr-3" />
              <span className="font-['Roboto']">Continue with Facebook</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E5E5E5]"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[#F9F7F4] text-[#666666] font-['Roboto']">Or continue with email</span>
            </div>
          </div>

          {/* Login Form */}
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
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Guest Access */}
          <div className="mt-6 text-center">
            <Link href="/" className="text-[#666666] hover:text-[#6D9886] text-sm font-['Roboto']">
              Continue as guest
            </Link>
          </div>

          {/* Sign Up Link */}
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

      {/* Right Side - Hero Image */}
      <div className="hidden lg:block lg:w-3/5 relative">
        <Image
          src="/login.png?height=800&width=600"
          alt="Happy pets with their families"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#6D9886] to-[#5a8070] opacity-80"></div>
        <div className="absolute inset-0 flex items-center justify-center text-white text-center p-12">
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
  )
}
