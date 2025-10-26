"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200"
            : "bg-white shadow-md"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            {/* Logo/Brand */}
            <Link
              href="/"
              className="group flex items-center gap-3"
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white font-bold text-lg">🛡️</span>
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
              </div>
              <div>
                <h1 className="font-black text-xl text-dark">
                  CampusShield
                </h1>
                <p className="text-xs text-gray">
                  FUTO Security
                </p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {[
                { href: "/", label: "Home" },
                { href: "/about", label: "About" },
                { href: "/features", label: "Features" },
                { href: "/how-it-works", label: "How It Works" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="relative font-medium text-gray-700 hover:text-primary transition-all duration-300 hover:scale-105 group"
                >
                  {item.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-accent transition-all duration-300 group-hover:w-full"></span>
                </Link>
              ))}
              
              {/* Emergency Report Button */}
              <Link
                href="/student/report"
                className="group relative bg-gradient-to-r from-accent to-orange-500 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 hover:-translate-y-0.5"
              >
                <div className="absolute inset-0 bg-white/20 rounded-xl transform group-hover:scale-110 transition-transform duration-300 opacity-0 group-hover:opacity-100"></div>
                <span className="relative flex items-center gap-2">
                  🚨 Report
                </span>
              </Link>

              {/* Admin Login */}
              <Link
                href="/admin/login"
                className="group bg-primary text-white px-6 py-3 rounded-xl font-semibold border border-primary hover:bg-primary-dark hover:shadow-lg transition-all duration-300 hover:scale-105 hover:-translate-y-0.5"
              >
                Admin
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden flex flex-col items-center justify-center w-10 h-10 space-y-1.5 transition-all duration-300 text-dark"
            >
              <span
                className={`block w-6 h-0.5 transition-all duration-300 ${
                  isMobileMenuOpen ? "rotate-45 translate-y-2 bg-accent" : "bg-current"
                }`}
              ></span>
              <span
                className={`block w-6 h-0.5 transition-all duration-300 ${
                  isMobileMenuOpen ? "opacity-0" : "bg-current"
                }`}
              ></span>
              <span
                className={`block w-6 h-0.5 transition-all duration-300 ${
                  isMobileMenuOpen ? "-rotate-45 -translate-y-2 bg-accent" : "bg-current"
                }`}
              ></span>
            </button>
          </div>

          {/* Mobile Menu */}
          <div
            className={`md:hidden overflow-hidden transition-all duration-500 ${
              isMobileMenuOpen ? "max-h-96 opacity-100 mt-4" : "max-h-0 opacity-0"
            }`}
          >
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-2xl">
              <div className="flex flex-col space-y-4">
                {[
                  { href: "/", label: "Home" },
                  { href: "/about", label: "About" },
                  { href: "/features", label: "Features" },
                  { href: "/how-it-works", label: "How It Works" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-gray-700 hover:text-primary font-medium py-2 px-4 rounded-lg hover:bg-gray-50 transition-all duration-300 transform hover:translate-x-2"
                  >
                    {item.label}
                  </Link>
                ))}
                
                <div className="border-t border-gray-200 pt-4 mt-2 space-y-3">
                  <Link
                    href="/student/report"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full bg-gradient-to-r from-accent to-orange-500 text-white text-center py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  >
                    🚨 Report Emergency
                  </Link>
                  <Link
                    href="/admin/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full bg-primary text-white text-center py-3 rounded-xl font-semibold border border-primary hover:bg-primary-dark transition-all duration-300 hover:scale-105"
                  >
                    Admin Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Spacer for fixed navbar */}
      <div className="h-20"></div>
    </>
  );
}