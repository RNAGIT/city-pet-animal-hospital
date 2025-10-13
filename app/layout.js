"use client";
import { SessionProvider } from "next-auth/react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Heart, User, LogOut, Menu, X, PawPrint, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import "../styles/globals.css";
import "../styles/ai-matching.css";
import { Poppins, Roboto } from "next/font/google";
import AddPetPromptModal from "@/components/AddPetPromptModal";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-roboto",
});

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>City Pet Animal Hospital - Professional Pet Care & Adoption</title>
        <meta name="description" content="City Pet Animal Hospital provides professional veterinary care, pet adoption services, and comprehensive animal welfare support. Find your perfect companion or get expert medical care for your pets." />
        <meta name="keywords" content="pet hospital, veterinary care, pet adoption, animal shelter, pet clinic, veterinary services, pet care, animal hospital" />
        <meta name="author" content="City Pet Animal Hospital" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://citypet.vercel.app/" />
        <meta property="og:title" content="City Pet Animal Hospital - Professional Pet Care & Adoption" />
        <meta property="og:description" content="Professional veterinary care, pet adoption services, and comprehensive animal welfare support." />
        <meta property="og:image" content="/placeholder-logo.png" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://citypet.vercel.app/" />
        <meta property="twitter:title" content="City Pet Animal Hospital - Professional Pet Care & Adoption" />
        <meta property="twitter:description" content="Professional veterinary care, pet adoption services, and comprehensive animal welfare support." />
        <meta property="twitter:image" content="/placeholder-logo.png" />

        {/* Favicon */}
        <link rel="icon" href="/placeholder-logo.png" />
        <link rel="apple-touch-icon" href="/placeholder-logo.png" />
      </head>
      <body className={`bg-[#F9F7F4] font-['Roboto'] ${poppins.variable} ${roboto.variable}`}>
        <SessionProvider 
          refetchInterval={5 * 60} // Refetch session every 5 minutes
          refetchOnWindowFocus={true} // Refetch session when window gets focus
        >
          <AppContent>{children}</AppContent>
        </SessionProvider>
      </body>
    </html>
  );
}
function AppContent({ children }) {
  const { data: session, status } = useSession();

  return (
    <>
      <ConditionalNavBar />
      <main>{children}</main>
      {status === 'authenticated' && session && (
        <AddPetPromptModal session={session} />
      )}
    </>
  );
}

function ConditionalNavBar() {
  const pathname = usePathname();
  
  // Don't show navigation bar for admin pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }
  
  return <NavBar />;
}

function NavBar() {
  const { data: session, status, update } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Auto-refresh session on focus and visibility changes
  useEffect(() => {
    const handleFocus = () => {
      if (session) {
        update();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && session) {
        update();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [session, update]);

  const handleSignOut = () => {
    // Clear the pet prompt flag so it shows again on next login
    sessionStorage.removeItem('petPromptDismissed');
    signOut({ callbackUrl: "/" });
  };

  const isActive = (path) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="bg-white shadow-lg p-4 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <Heart className="h-8 w-8 text-[#6D9886]" />
          <span className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          <Link 
            href="/" 
            className={`transition-colors ${
              isActive("/") 
                ? "text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1" 
                : "text-[#333333] hover:text-[#6D9886]"
            }`}
          >
            Home
          </Link>
          <Link 
            href="/about" 
            className={`transition-colors ${
              isActive("/about") 
                ? "text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1" 
                : "text-[#333333] hover:text-[#6D9886]"
            }`}
          >
            About
          </Link>
          <Link 
            href="/services" 
            className={`transition-colors ${
              isActive("/services") 
                ? "text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1" 
                : "text-[#333333] hover:text-[#6D9886]"
            }`}
          >
            Services
          </Link>
          <Link 
            href="/pets" 
            className={`transition-colors ${
              isActive("/pets") 
                ? "text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1" 
                : "text-[#333333] hover:text-[#6D9886]"
            }`}
          >
            Pets
          </Link>
          <Link 
            href="/contact" 
            className={`transition-colors ${
              isActive("/contact") 
                ? "text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1" 
                : "text-[#333333] hover:text-[#6D9886]"
            }`}
          >
            Contact
          </Link>
          <Link 
            href="/street-pets" 
            className={`flex items-center space-x-1 transition-colors ${
              isActive("/street-pets") 
                ? "text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1" 
                : "text-[#333333] hover:text-[#6D9886]"
            }`}
          >
            <PawPrint className="h-4 w-4" />
            <span>Street Pets</span>
          </Link>
          {status === "authenticated" && (
            <Link 
              href="/my-pets" 
              className={`flex items-center space-x-1 transition-colors ${
                isActive("/my-pets") 
                  ? "text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1" 
                  : "text-[#333333] hover:text-[#6D9886]"
              }`}
              title="My Pets"
            >
              <PawPrint className="h-4 w-4" />
              <span>My Pets</span>
            </Link>
          )}
          <Link
            href="/donate"
            className={`px-4 py-2 rounded-lg transition-colors ${
              isActive("/donate")
                ? "bg-[#e09d3a] text-white"
                : "bg-[#FFB344] text-white hover:bg-[#e09d3a]"
            }`}
          >
            Donate
          </Link>
        </div>

        {/* Desktop Auth Section */}
        <div className="hidden md:flex items-center space-x-4">
          {status === "loading" ? (
            <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
          ) : status === "authenticated" ? (
            <>
              <Link 
                href="/my-pets/add" 
                className="flex items-center space-x-1 text-[#333333] hover:text-[#6D9886] transition-colors"
                title="Add Own Pet"
              >
                <Plus className="h-5 w-5" />
                <span className="text-sm font-medium">Add Pet</span>
              </Link>
              <Link href="/profile" className="flex items-center text-[#333333] hover:text-[#6D9886] transition-colors">
                <User className="h-6 w-6" />
              </Link>
              {session.user.role === "superAdmin" && (
                <Link href="/admin/users" className="text-[#333333] hover:text-[#6D9886] transition-colors">
                  Admin Panel
                </Link>
              )}
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-2 text-[#333333] hover:text-[#6D9886] transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-[#333333] hover:text-[#6D9886] transition-colors">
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
              className={`block py-2 transition-colors ${
                isActive("/") 
                  ? "text-[#6D9886] font-medium" 
                  : "text-[#333333] hover:text-[#6D9886]"
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/about"
              className={`block py-2 transition-colors ${
                isActive("/about") 
                  ? "text-[#6D9886] font-medium" 
                  : "text-[#333333] hover:text-[#6D9886]"
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              About
            </Link>
            <Link
              href="/services"
              className={`block py-2 transition-colors ${
                isActive("/services") 
                  ? "text-[#6D9886] font-medium" 
                  : "text-[#333333] hover:text-[#6D9886]"
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Services
            </Link>
            <Link
              href="/pets"
              className={`block py-2 transition-colors ${
                isActive("/pets") 
                  ? "text-[#6D9886] font-medium" 
                  : "text-[#333333] hover:text-[#6D9886]"
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Pets
            </Link>
            <Link
              href="/contact"
              className={`block py-2 transition-colors ${
                isActive("/contact") 
                  ? "text-[#6D9886] font-medium" 
                  : "text-[#333333] hover:text-[#6D9886]"
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact
            </Link>
            <Link
              href="/street-pets"
              className={`flex items-center space-x-2 py-2 transition-colors ${
                isActive("/street-pets")
                  ? "text-[#6D9886] font-medium" 
                  : "text-[#333333] hover:text-[#6D9886]"
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <PawPrint className="h-4 w-4" />
              <span>Street Pets</span>
            </Link>
            <Link
              href="/donate"
              className={`block py-2 transition-colors ${
                isActive("/donate")
                  ? "text-[#6D9886] font-medium" 
                  : "text-[#333333] hover:text-[#6D9886]"
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Donate
            </Link>
            
            {/* My Pets Section - Mobile (for authenticated users) */}
            {status === "authenticated" && (
              <div className="border-t border-gray-200 pt-2 mt-2">
                <Link
                  href="/my-pets/add"
                  className="flex items-center py-2 text-[#333333] hover:text-[#6D9886] transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add Pet
                </Link>
                <Link
                  href="/my-pets"
                  className={`flex items-center py-2 transition-colors ${
                    isActive("/my-pets")
                      ? "text-[#6D9886] font-medium" 
                      : "text-[#333333] hover:text-[#6D9886]"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <PawPrint className="h-5 w-5 mr-2" />
                  My Pets
                </Link>
              </div>
            )}
            
            {/* Mobile Auth Section */}
            <div className="border-t border-gray-200 pt-2 mt-2">
              {status === "loading" ? (
                <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
              ) : status === "authenticated" ? (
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
