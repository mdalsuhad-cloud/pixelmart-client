
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export default function AdminUsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Load users
  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // Check authentication
      const sessionResult = await authClient.getSession();

      if (sessionResult?.error) {
        throw new Error(sessionResult.error.message);
      }

      const currentUser = sessionResult?.data?.user;

      if (!currentUser) {
        router.replace("/login");
        return;
      }

      // Only admin can access this page
      if (currentUser.role !== "admin") {
        router.replace(
          `/dashboard/${currentUser.role || "buyer"}`
        );
        return;
      }

      // Fetch users from backend
      const result = await api("/api/admin/users");

      if (!result?.success || !Array.isArray(result.users)) {
        throw new Error(
          result?.message || "Failed to load users."
        );
      }

      setUsers(result.users);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Search and filter
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (user.name || "").toLowerCase().includes(searchText) ||
        (user.email || "").toLowerCase().includes(searchText);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  // Statistics
  const stats = [
    {
      title: "Total Users",
      value: users.length,
      icon: "♙",
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Buyers",
      value: users.filter((u) => u.role === "buyer").length,
      icon: "♧",
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Sellers",
      value: users.filter((u) => u.role === "seller").length,
      icon: "▦",
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Admins",
      value: users.filter((u) => u.role === "admin").length,
      icon: "◈",
      color: "bg-purple-50 text-purple-600",
    },
  ];

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Role styles
  const getRoleStyle = (role) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-700";
      case "seller":
        return "bg-blue-100 text-blue-700";
      case "buyer":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  // Status styles
  const getStatusStyle = (status) => {
    if (status === "active") {
      return "bg-green-100 text-green-700";
    }

    return "bg-red-100 text-red-700";
  };

  return (
    <main className="min-h-screen bg-[#FAFAF9]">
      <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-10">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard/admin"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-orange-600"
            >
              ← Back to Dashboard
            </Link>

            <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Administration Panel
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Manage Users
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View and monitor all PixelMart marketplace users.
            </p>
          </div>

          <button
            onClick={loadUsers}
            disabled={loading}
            className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ↻ Refresh Users
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="font-bold text-red-700">
              Unable to load users
            </p>

            <p className="mt-1 text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={loadUsers}
              className="mt-3 text-sm font-bold text-red-700 underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-500">
                  {stat.title}
                </p>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${stat.color}`}
                >
                  {stat.icon}
                </div>
              </div>

              <p className="mt-5 text-3xl font-extrabold text-gray-900">
                {loading ? "—" : stat.value.toLocaleString("en-BD")}
              </p>
            </div>
          ))}
        </div>

        {/* Users Section */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          {/* Search and Filters */}
          <div className="border-b border-gray-100 p-5 sm:p-6">
            <h2 className="text-xl font-extrabold text-gray-900">
              All Users
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Search and filter registered accounts.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100"
              />

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-orange-400"
              >
                <option value="all">All Roles</option>
                <option value="buyer">Buyer</option>
                <option value="seller">Seller</option>
                <option value="admin">Admin</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-orange-400"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : filteredUsers.length === 0 ? (
            /* Empty State */
            <div className="px-6 py-16 text-center">
              <div className="text-5xl text-gray-300">♙</div>

              <h3 className="mt-4 text-lg font-bold text-gray-900">
                No Users Found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                No accounts match your search or filters.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Joined</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map((user) => (
                      <tr
                        key={user._id}
                        className="transition hover:bg-orange-50/30"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                              {(user.name || user.email || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <span className="font-bold text-gray-900">
                              {user.name || "Unnamed User"}
                            </span>
                          </div>
                        </td>

                        <td className="break-all px-6 py-5 text-sm text-gray-600">
                          {user.email || "—"}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getRoleStyle(user.role)}`}
                          >
                            {user.role || "buyer"}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(user.status)}`}
                          >
                            {user.status || "unknown"}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm text-gray-500">
                          {formatDate(user.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid gap-4 p-4 md:hidden">
                {filteredUsers.map((user) => (
                  <article
                    key={user._id}
                    className="rounded-xl border border-gray-200 p-5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                        {(user.name || user.email || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-gray-900">
                          {user.name || "Unnamed User"}
                        </h3>

                        <p className="break-all text-xs text-gray-500">
                          {user.email || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getRoleStyle(user.role)}`}
                      >
                        {user.role || "buyer"}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusStyle(user.status)}`}
                      >
                        {user.status || "unknown"}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-gray-500">
                      Joined: {formatDate(user.createdAt)}
                    </p>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* Footer */}
          {!loading && (
            <div className="border-t border-gray-100 bg-gray-50 px-6 py-4">
              <p className="text-sm font-semibold text-gray-600">
                Showing {filteredUsers.length} of {users.length} users
              </p>
            </div>
          )}
        </section>

        {/* Back Button */}
        <div className="mt-6">
          <Link
            href="/dashboard/admin"
            className="text-sm font-bold text-orange-600 transition hover:text-orange-700"
          >
            ← Back to Admin Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
