"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const pathname = usePathname();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setHasScrolled(window.scrollY > 0);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

    return (
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        hasScrolled ? 'bg-white/90 backdrop-blur-md shadow-md' : 'bg-white/60 backdrop-blur-sm'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <Link href="/" className="flex items-center">
              <span className="text-2xl font-bold text-black">Eventify</span>
            </Link>

            {/* Right-side: only Sign in / Signup */}
            <div className="hidden sm:flex sm:items-center sm:space-x-4">
              <Link href="/login" className="text-gray-700 hover:text-black px-3 py-1 rounded-md">Sign in</Link>
              <Link href="/signup" className="bg-black text-white px-4 py-2 rounded-md font-medium">Sign up</Link>
            </div>

            {/* Mobile menu button */}
            <div className="sm:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-black hover:bg-gray-100 transition-colors"
                aria-expanded={isOpen}
              >
                <span className="sr-only">Open main menu</span>
                {!isOpen ? (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                ) : (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu overlay shows only Sign in / Sign up */}
        <div className={`${isOpen ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'} sm:hidden fixed top-16 left-0 right-0 bottom-0 bg-black/30 backdrop-blur-sm transition-all duration-300 ease-in-out z-50`}> 
          <div className="mobile-auth-overlay">
            <div className="mobile-auth-box">
              <Link href="/login" className="block text-lg text-gray-800 mb-4">Sign in</Link>
              <Link href="/signup" className="block text-lg bg-black text-white px-4 py-2 rounded">Sign up</Link>
            </div>
          </div>
        </div>
      </nav>
    );
  };

  export default Navbar;