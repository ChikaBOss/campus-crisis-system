"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter, usePathname } from "next/navigation"; // ✅ Add usePathname
import AdminSidebar from "./../components/AdminDashboard/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname(); // ✅ Get current path
  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState<any>(null);

  // ✅ Check if current page is login page
  const isLoginPage = pathname === "/admin/login";

  // ✅ Protect admin routes (except login page)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      // Don't redirect if we're already on the login page
      if (!isLoginPage && !user) {
        router.push("/admin/login");
      } else {
        setAdmin(user);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router, isLoginPage]); // ✅ Add isLoginPage to dependencies

  // ✅ Logout
  const handleLogout = async () => {
    await signOut(auth);
    router.push("/admin/login");
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen text-gray-600">
        Checking session...
      </div>
    );

  return (
    <div className="flex min-h-screen bg-gray-50 overflow-x-hidden">
      {/* ✅ Only show sidebar on non-login pages */}
      {!isLoginPage && <AdminSidebar />}

      {/* ✅ Main Content Wrapper */}
      <div className={`flex-1 flex flex-col w-full ${!isLoginPage ? 'md:ml-64' : ''}`}>
        {/* ✅ Only show top bar on non-login pages */}
        {!isLoginPage && (
          <header className="flex items-center justify-between bg-white border-b border-gray-200 px-4 py-3 md:hidden sticky top-0 z-20">
            <h1 className="text-lg font-semibold text-gray-800">Admin Dashboard</h1>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-600 border border-gray-300 rounded-md px-3 py-1 hover:bg-gray-100"
            >
              Logout
            </button>
          </header>
        )}

        {/* ✅ Main Content */}
        <main
          className={`
            flex-1 p-4 sm:p-6 md:p-8 
            bg-gray-50 
            min-h-screen 
            w-full 
            max-w-[1600px] 
            mx-auto 
            transition-all
            overflow-y-auto
            ${isLoginPage ? 'flex items-center justify-center' : ''}
          `}
        >
          {children}
        </main>
      </div>
    </div>
  );
}