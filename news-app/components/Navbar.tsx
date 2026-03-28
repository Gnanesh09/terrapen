"use client";
import Link from "next/link";
import { useState } from "react";
import { Zap, Menu, X, TrendingUp } from "lucide-react";

const LINKS = [
  { label: "Markets", href: "/?category=markets" },
  { label: "Economy", href: "/?category=economy" },
  { label: "Tech", href: "/?category=tech" },
  { label: "Finance", href: "/?category=finance" },
  { label: "World", href: "/?category=world" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight">
              New India<span className="text-green-500"> Journal</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="text-sm font-medium text-gray-600 hover:text-black transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:flex items-center gap-1 text-sm text-gray-500">
              <TrendingUp className="w-4 h-4" /> Live
            </span>
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden p-2 rounded-md hover:bg-gray-100"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t px-4 py-3 space-y-2">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="block text-sm font-medium text-gray-700 py-1"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
