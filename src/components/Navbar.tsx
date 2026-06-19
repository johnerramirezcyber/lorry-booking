"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface User {
  userId: string;
  email: string;
  name: string;
  role: "CUSTOMER" | "ADMIN";
}

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
  }

  return (
    <nav className="bg-white border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="text-xl font-bold text-blue-600">
            LorryBook
          </Link>

          <div className="hidden sm:flex items-center gap-6">
            <Link href="/" className="text-zinc-600 hover:text-zinc-900 transition-colors">
              Home
            </Link>
            <Link href="/book" className="text-zinc-600 hover:text-zinc-900 transition-colors">
              Book Now
            </Link>
            {user ? (
              <>
                <Link
                  href={user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard"}
                  className="text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm bg-zinc-100 hover:bg-zinc-200 px-4 py-2 rounded-lg transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="text-sm bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            className="sm:hidden p-2 rounded-lg hover:bg-zinc-100"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="sm:hidden pb-4 space-y-2">
            <Link href="/" className="block px-3 py-2 rounded-lg hover:bg-zinc-100" onClick={() => setMenuOpen(false)}>
              Home
            </Link>
            <Link href="/book" className="block px-3 py-2 rounded-lg hover:bg-zinc-100" onClick={() => setMenuOpen(false)}>
              Book Now
            </Link>
            {user ? (
              <>
                <Link
                  href={user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard"}
                  className="block px-3 py-2 rounded-lg hover:bg-zinc-100"
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => { handleLogout(); setMenuOpen(false); }}
                  className="block w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block px-3 py-2 rounded-lg hover:bg-zinc-100" onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
                <Link href="/register" className="block px-3 py-2 rounded-lg hover:bg-zinc-100" onClick={() => setMenuOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
