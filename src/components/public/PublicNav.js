"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X, Anchor } from "lucide-react";

export default function PublicNav() {
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
    { href: "/services", label: "Services" },
    { href: "/track", label: "Track Shipment" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-blue-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-[#0f2557] rounded-lg flex items-center justify-center">
              <Anchor className="w-5 h-5 text-amber-400" />
            </div>
            <div className="leading-tight">
              <div className="font-display font-bold text-[#0f2557] text-sm tracking-wide">AKEMO'S</div>
              <div className="text-[10px] text-blue-600 font-medium tracking-widest uppercase">Investment</div>
            </div>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-gray-600 hover:text-[#0f2557] transition-colors"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/office/login"
              className="ml-2 px-4 py-2 border border-[#0f2557] text-[#0f2557] text-sm font-medium rounded-lg hover:bg-blue-50 transition-colors"
            >
              Staff Login
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button className="md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="block text-sm font-medium text-gray-700 hover:text-[#0f2557]"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/office/login"
            className="block text-sm font-medium text-blue-700"
            onClick={() => setOpen(false)}
          >
            Staff Login →
          </Link>
        </div>
      )}
    </nav>
  );
}
