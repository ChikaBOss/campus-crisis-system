"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false); // State for sidebar visibility

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/admin/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const links = [
    { name: "Overview", href: "/admin", icon: "📊" },
    { name: "Live Feed", href: "/admin/livefeed", icon: "🔴" },
    { name: "Analytics", href: "/admin/analytics", icon: "📈📉"  },
    { name: "Settings", href: "/admin/settings", icon: "⚙️" },
  ];

  return (
    <>
      {/* Hamburger Button for Mobile */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-gray-800 text-white rounded-md focus:outline-none"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
          />
        </svg>
      </button>

      {/* Overlay for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`bg-dark text-white w-64 min-h-screen p-6 fixed left-0 top-0 shadow-xl border-r border-gray-700 flex flex-col z-40 transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 md:w-64 md:min-h-screen md:flex md:flex-col`}
      >
        {/* Logo/Brand */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">🛡️</span>
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Security Admin</h2>
              <p className="text-xs text-gray-400">CampusShield</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1">
          <ul className="space-y-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setIsOpen(false)} // Close sidebar on link click (mobile)
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    pathname === link.href
                      ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg"
                      : "hover:bg-gray-800 hover:translate-x-1 text-gray-300"
                  }`}
                >
                  <span className="text-lg">{link.icon}</span>
                  <span className="font-semibold">{link.name}</span>
                  {pathname === link.href && (
                    <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Info & Logout */}
        <div className="border-t border-gray-700 pt-6">
          <div className="flex items-center gap-3 mb-4 px-4 py-2">
            <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-gray-400 text-sm">👤</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">Security Team</p>
              <p className="text-xs text-gray-400">Admin</p>
            </div>
          </div>

          <button
            onClick={() => {
              handleLogout();
              setIsOpen(false); // Close sidebar on logout (mobile)
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-red-900 hover:text-white transition-all duration-300 group"
          >
            <span className="text-lg group-hover:scale-110 transition-transform">🚪</span>
            <span className="font-semibold">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}