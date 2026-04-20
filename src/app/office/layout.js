"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Anchor, LayoutDashboard, Package, Users, LogOut,
  Settings, Menu, X, ChevronRight
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/office/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/office/bls", icon: Package, label: "Bill of Lading" },
  { href: "/office/admin", icon: Users, label: "Admin", adminOnly: true },
  { href: "/office/settings", icon: Settings, label: "Settings" },
];

export default function OfficeLayout({ children }) {
  const { user, userData, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const isLoginPage = pathname === "/office/login";

  useEffect(() => {
    if (!isLoginPage && !loading && !user) router.push("/office/login");
  }, [user, loading, router, isLoginPage]);

  // Force password change before any other page
  useEffect(() => {
    if (!isLoginPage && !loading && user && userData?.must_change_password && pathname !== "/office/settings") {
      router.replace("/office/settings");
    }
  }, [user, loading, userData, pathname, isLoginPage, router]);

  if (isLoginPage) return <>{children}</>;

  if (loading || !user) return (
    <div className="min-h-screen bg-[#0f2557] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const handleLogout = async () => {
    await logout();
    router.push("/office/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "w-64" : "w-16"} bg-[#0f2557] flex flex-col transition-all duration-300 shrink-0`}>
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-blue-900">
          <div className="w-8 h-8 bg-amber-400 rounded-lg flex items-center justify-center shrink-0">
            <Anchor className="w-4 h-4 text-[#0f2557]" />
          </div>
          {sidebarOpen && (
            <div className="ml-3 overflow-hidden">
              <div className="font-display font-bold text-white text-sm leading-tight whitespace-nowrap">AKEMO&apos;S</div>
              <div className="text-blue-300 text-[10px] tracking-widest whitespace-nowrap">E-OFFICE</div>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-auto text-blue-300 hover:text-white"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {navItems.map(({ href, icon: Icon, label, adminOnly }) => {
            if (adminOnly && userData?.role !== "admin") return null;
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  active
                    ? "bg-amber-400 text-[#0f2557] font-semibold"
                    : "text-blue-200 hover:bg-blue-900 hover:text-white"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {sidebarOpen && <span className="text-sm">{label}</span>}
                {sidebarOpen && active && <ChevronRight className="w-4 h-4 ml-auto" />}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-blue-900">
          <div className={`flex items-center gap-3 mb-2 px-1 ${!sidebarOpen && "justify-center"}`}>
            <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-[#0f2557] font-bold text-sm shrink-0">
              {(userData?.name || user.email || "?").charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
                <div className="text-white text-sm font-medium truncate">{userData?.name || user.email}</div>
                <div className="text-blue-400 text-xs capitalize">{userData?.role || "staff"}</div>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-blue-300 hover:text-white hover:bg-blue-900 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span className="text-sm">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
