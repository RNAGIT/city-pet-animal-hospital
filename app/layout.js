"use client";
import { SessionProvider } from "next-auth/react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Heart, User, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#F9F7F4] font-['Roboto']">
        <SessionProvider>
          <NavBar />
          <main>{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}

function NavBar() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
  };

  return (
    <nav className="bg-white shadow-lg p-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <Heart className="h-8 w-8 text-[#6D9886]" />
          <span className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          <Link href="/" className="text-[#333333] hover:text-[#6D9886] transition-colors">
            Home
          </Link>
          <Link href="/about" className="text-[#333333] hover:text-[#6D9886] transition-colors">
            About
          </Link>
          <Link href="/services" className="text-[#333333] hover:text-[#6D9886] transition-colors">
            Services
          </Link>
          <Link href="/pets" className="text-[#333333] hover:text-[#6D9886] transition-colors">
            Pets
          </Link>
          <Link href="/contact" className="text-[#333333] hover:text-[#6D9886] transition-colors">
            Contact
          </Link>
          <Link href="/donate" className="bg-[#FFB344] text-white px-4 py-2 rounded-lg hover:bg-[#e09d3a] transition-colors">
            Donate
          </Link>
        </div>

        {/* Desktop Auth Section */}
        <div className="hidden md:flex items-center space-x-4">
          {status === "authenticated" ? (
            <>
              <Link href="/profile" className="flex items-center text-[#333333] hover:text-[#6D9886]">
                <User className="h-6 w-6" />
              </Link>
              {session.user.role === "superAdmin" && (
                <Link href="/admin/users" className="text-[#333333] hover:text-[#6D9886]">
                  Admin Panel
                </Link>
              )}
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-2 text-[#333333] hover:text-[#6D9886]"
              >
                <LogOut className="h-5 w-5" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-[#333333] hover:text-[#6D9886]">
                Login
              </Link>
              <Link href="/signup" className="bg-[#6D9886] text-white px-4 py-2 rounded-lg hover:bg-[#5a8070] transition-all">
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2"
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6 text-[#333333]" />
          ) : (
            <Menu className="h-6 w-6 text-[#333333]" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
          <div className="px-4 py-2 space-y-2">
            <Link
              href="/"
              className="block py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/about"
              className="block py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              About
            </Link>
            <Link
              href="/services"
              className="block py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Services
            </Link>
            <Link
              href="/pets"
              className="block py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Pets
            </Link>
            <Link
              href="/contact"
              className="block py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact
            </Link>
            <Link
              href="/donate"
              className="block py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Donate
            </Link>
            
            {/* Mobile Auth Section */}
            <div className="border-t border-gray-200 pt-2 mt-2">
              {status === "authenticated" ? (
                <>
                  <Link
                    href="/profile"
                    className="flex items-center py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <User className="h-5 w-5 mr-2" />
                    Profile
                  </Link>
                  {session.user.role === "superAdmin" && (
                    <Link
                      href="/admin/users"
                      className="block py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleSignOut();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center w-full py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
                  >
                    <LogOut className="h-5 w-5 mr-2" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="block py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="block py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}