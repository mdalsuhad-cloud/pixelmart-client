
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const navigation = {
  admin: [
    { name: "Overview", icon: "◈", path: "" },
    { name: "Users", icon: "♙", path: "/users" },
    { name: "Sellers", icon: "♧", path: "/sellers" },
    { name: "Products", icon: "▦", path: "/products" },
    { name: "Orders", icon: "▤", path: "/orders" },
    { name: "Payments", icon: "◇", path: "/payments" },
    { name: "Reviews", icon: "☆", path: "/reviews" },
  ],

  seller: [
    { name: "Overview", icon: "◈", path: "" },
    { name: "Products", icon: "▦", path: "/products" },
    { name: "Sales", icon: "↗", path: "/sales" },
    { name: "Earnings", icon: "৳", path: "/earnings" },
    { name: "Reviews", icon: "☆", path: "/reviews" },
    { name: "Profile", icon: "♙", path: "/profile" },
  ],

  buyer: [
    { name: "Overview", icon: "◈", path: "" },
    { name: "Purchases", icon: "▤", path: "/purchases" },
    { name: "Reviews", icon: "☆", path: "/reviews" },
    { name: "Profile", icon: "♙", path: "/profile" },
  ],
};

function formatLabel(value) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function Dashboard() {
  const params = useParams();
  const pathname = usePathname();

  const requestedRole = params.role;

  const [role, setRole] = useState("buyer");
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const sessionResult = await authClient.getSession();
        const currentUser = sessionResult?.data?.user;

        if (!currentUser) {
          window.location.href = "/login";
          return;
        }

        if (!active) return;

        const actualRole = currentUser.role || "buyer";

        setUser(currentUser);
        setRole(actualRole);

        if (requestedRole !== actualRole) {
          window.location.replace(`/dashboard/${actualRole}`);
          return;
        }

        const result = await api(`/api/dashboard/${actualRole}`);

        if (active) {
          setStats(result);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load dashboard.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [requestedRole]);

  async function handleLogout() {
    try {
      await authClient.signOut();
      window.location.href = "/";
    } catch (err) {
      setError(err.message || "Logout failed.");
    }
  }

  const links = navigation[role] || navigation.buyer;

  const currentPage = pathname.split("/").filter(Boolean).pop();

  return (
    <main className="min-h-screen bg-[#FAFAF9]">

      {/* MOBILE HEADER */}
      <div className="sticky top-16 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-4 lg:hidden">
        <Link href="/" className="text-xl font-extrabold text-gray-900">
          <span className="text-orange-600">◈</span> PixelMart
        </Link>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-bold"
          aria-label="Toggle dashboard menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "Close ✕" : "Menu ☰"}
        </button>
      </div>

      <div className="mx-auto flex max-w-[1600px]">

        {/* SIDEBAR */}
        <aside
          className={`${
            menuOpen ? "block" : "hidden"
          } fixed inset-x-0 bottom-0 top-[128px] z-40 w-full overflow-y-auto border-r border-gray-200 bg-white p-5 lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)] lg:w-64 lg:shrink-0`}
        >
          <Link
            href="/"
            className="hidden items-center gap-2 text-2xl font-extrabold text-gray-900 lg:flex"
          >
            <span className="text-orange-600">◈</span>
            PixelMart
          </Link>

          <div className="mt-7 rounded-xl bg-orange-50 p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
              {role} workspace
            </p>

            <p className="mt-2 truncate text-sm font-semibold text-gray-800">
              {user?.name || "Welcome"}
            </p>

            <p className="mt-1 truncate text-xs text-gray-500">
              {user?.email || ""}
            </p>
          </div>

          <p className="mb-3 mt-8 px-3 text-xs font-bold uppercase tracking-widest text-gray-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {links.map((item) => {
              const href = `/dashboard/${role}${item.path}`;
              const active =
                item.path === ""
                  ? currentPage === role
                  : pathname === href;

              return (
                <Link
                  key={item.name}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-orange-50 text-orange-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-orange-600"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.name}

                  {active && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-orange-500" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-10 border-t border-gray-100 pt-5">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-orange-600"
            >
              <span>⌂</span>
              Back to Marketplace
            </Link>

            <button
              onClick={handleLogout}
              className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <span>↪</span>
              Logout
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <section className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">

          {/* PAGE HEADER */}
          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Workspace Overview
              </span>

              <h1 className="mt-2 text-3xl font-extrabold capitalize tracking-tight text-gray-900 sm:text-4xl">
                {role} Dashboard
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Welcome back, {user?.name || "User"}. Here's your marketplace overview.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-gray-800">
                  {user?.name || "User"}
                </p>
                <p className="text-xs capitalize text-gray-500">{role}</p>
              </div>
            </div>
          </div>

          {/* ERROR STATE */}
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-5">
              <p className="font-bold text-red-700">
                Unable to load dashboard
              </p>

              <p className="mt-1 text-sm text-red-600">{error}</p>

              <button
                onClick={() => window.location.reload()}
                className="mt-3 text-sm font-bold text-red-700 underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* LOADING STATE */}
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="h-32 animate-pulse rounded-2xl border border-gray-100 bg-white"
                />
              ))}
            </div>
          ) : stats?.stats ? (

            /* DYNAMIC STATISTICS */
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Object.entries(stats.stats).map(([key, value], index) => (
                <article
                  key={key}
                  className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-500">
                      {formatLabel(key)}
                    </span>

                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-lg text-orange-600">
                      {["◈", "↗", "▦", "৳", "☆", "▤"][index % 6]}
                    </span>
                  </div>

                  <strong className="mt-5 block break-words text-3xl font-extrabold text-gray-900">
                    {typeof value === "number"
                      ? value.toLocaleString()
                      : String(value ?? "—")}
                  </strong>
                </article>
              ))}
            </div>
          ) : !error ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
              <div className="text-4xl text-orange-500">◈</div>

              <h2 className="mt-4 text-xl font-bold text-gray-900">
                No dashboard statistics available
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Your account activity will appear here when available.
              </p>
            </div>
          ) : null}

          {/* QUICK LINKS */}
          <div className="mt-12">
            <h2 className="mb-5 text-xl font-extrabold text-gray-900">
              Quick Access
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Link
                href="/explore"
                className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-orange-300 hover:shadow-lg"
              >
                <span className="text-2xl text-orange-600">⌕</span>
                <h3 className="mt-4 font-bold text-gray-900">
                  Explore Products
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Discover digital products and creative assets.
                </p>
              </Link>

              {role === "seller" && (
                <Link
                  href="/dashboard/seller/products"
                  className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-orange-300 hover:shadow-lg"
                >
                  <span className="text-2xl text-orange-600">▦</span>
                  <h3 className="mt-4 font-bold text-gray-900">
                    Manage Products
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Manage your digital product collection.
                  </p>
                </Link>
              )}

              {role === "buyer" && (
                <Link
                  href="/dashboard/buyer/purchases"
                  className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-orange-300 hover:shadow-lg"
                >
                  <span className="text-2xl text-orange-600">▤</span>
                  <h3 className="mt-4 font-bold text-gray-900">
                    My Purchases
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Access your purchased digital products.
                  </p>
                </Link>
              )}

              {role === "admin" && (
                <Link
                  href="/dashboard/admin/users"
                  className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-orange-300 hover:shadow-lg"
                >
                  <span className="text-2xl text-orange-600">♙</span>
                  <h3 className="mt-4 font-bold text-gray-900">
                    Manage Users
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    View and manage marketplace accounts.
                  </p>
                </Link>
              )}
            </div>
          </div>

        </section>
      </div>
    </main>
  );
}
