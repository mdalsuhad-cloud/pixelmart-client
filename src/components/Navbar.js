
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const [session, setSession] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const pathname = usePathname();

  useEffect(() => {
    let active = true;

    authClient
      .getSession()
      .then((r) => {
        if (active) {
          setSession(r?.data?.session ? r.data : null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setSession(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  const user = session?.user;
  const role = user?.role || "buyer";

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/explore", label: "Explore Products" },
    { href: "/become-seller", label: "Become a Seller" },
    { href: `/dashboard/${role}`, label: "Dashboard" },
  ];

  const dashboardLink = `/dashboard/${role}`;
  const profileLink = `/dashboard/${role}/profile`;

  const displayName = user?.name || "User";
  const initials = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      setSession(null);
      setMenuOpen(false);
      setProfileOpen(false);
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/95 shadow-sm backdrop-blur-md">

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* LOGO */}
        <Link
          href="/"
          className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-gray-900"
        >
          <span className="text-3xl text-orange-600">◈</span>
          Pixel<span className="text-orange-600">Mart</span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-semibold transition-colors ${
                isActive(link.href)
                  ? "text-orange-600"
                  : "text-gray-600 hover:text-orange-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* DESKTOP AUTH */}
        <div className="hidden items-center gap-3 md:flex">

          {loading ? (
            <div className="h-10 w-10 animate-pulse rounded-full bg-gray-100" />
          ) : user ? (

            /* PROFILE DROPDOWN */
            <div className="relative">

              {/* PROFILE BUTTON */}
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className={`flex items-center gap-2 rounded-full border p-1.5 pr-3 transition ${
                  profileOpen
                    ? "border-orange-300 bg-orange-50"
                    : "border-gray-200 hover:border-orange-300 hover:bg-orange-50"
                }`}
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
              >

                {/* PROFILE PHOTO */}
                <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-orange-100 text-sm font-extrabold text-orange-600">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>

                <span className="max-w-28 truncate text-sm font-bold text-gray-800">
                  {displayName}
                </span>

                <svg
                  className={`h-4 w-4 text-gray-500 transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m19 9-7 7-7-7"
                  />
                </svg>
              </button>

              {/* DROPDOWN MENU */}
              {profileOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-72 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">

                  {/* USER INFORMATION */}
                  <div className="border-b border-gray-100 bg-orange-50/60 p-5">

                    <div className="flex items-center gap-3">

                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-orange-100 text-xl font-extrabold text-orange-600 shadow-sm">
                        {user.image ? (
                          <img
                            src={user.image}
                            alt={displayName}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          initials
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-extrabold text-gray-900">
                          {displayName}
                        </h3>

                        <p className="mt-1 truncate text-xs text-gray-500">
                          {user.email}
                        </p>
                      </div>

                    </div>

                    {/* PROFILE TYPE */}
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-500">
                        Profile Type
                      </span>

                      <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold capitalize text-orange-700">
                        {role}
                      </span>
                    </div>

                  </div>

                  {/* MENU LINKS */}
                  <div className="space-y-1 p-2">

                    <Link
                      href={dashboardLink}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
                    >
                      <span className="text-lg">▦</span>
                      Dashboard
                    </Link>

                    <Link
                      href={profileLink}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
                    >
                      <span className="text-lg">♙</span>
                      Edit Profile
                    </Link>

                  </div>

                  {/* LOGOUT */}
                  <div className="border-t border-gray-100 p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
                    >
                      <span className="text-lg">↪</span>
                      Logout
                    </button>
                  </div>

                </div>
              )}

            </div>

          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-gray-700 transition hover:text-orange-600"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700 hover:shadow-md"
              >
                Get Started
              </Link>
            </>
          )}

        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-xl text-gray-700 transition hover:bg-orange-50 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

      </div>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-5 shadow-lg md:hidden">

          <nav className="flex flex-col gap-2">

            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  isActive(link.href)
                    ? "bg-orange-50 text-orange-600"
                    : "text-gray-700 hover:bg-orange-50 hover:text-orange-600"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="my-2 border-t border-gray-100" />

            {loading ? (
              <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
            ) : user ? (

              <>
                {/* MOBILE USER CARD */}
                <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">

                  <div className="flex items-center gap-3">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-orange-100 text-lg font-extrabold text-orange-600 shadow-sm">
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initials
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-gray-900">
                        {displayName}
                      </p>

                      <p className="truncate text-xs text-gray-500">
                        {user.email}
                      </p>

                      <span className="mt-1 inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold capitalize text-orange-700">
                        {role}
                      </span>
                    </div>

                  </div>

                </div>

                {/* MOBILE PROFILE LINKS */}
                <Link
                  href={dashboardLink}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
                >
                  ▦ Dashboard
                </Link>

                <Link
                  href={profileLink}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
                >
                  ♙ Edit Profile
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-4 py-3 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
                >
                  ↪ Logout
                </button>

              </>

            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-orange-50"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-orange-600 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-orange-700"
                >
                  Get Started
                </Link>
              </>
            )}

          </nav>
        </div>
      )}

    </header>
  );
}
