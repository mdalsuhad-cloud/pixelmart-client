
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export default function AdminSellersPage() {
  const router = useRouter();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [processingId, setProcessingId] = useState(null);

  // Load seller applications
  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const sessionResult = await authClient.getSession();

      if (sessionResult?.error) {
        throw new Error(sessionResult.error.message);
      }

      const currentUser = sessionResult?.data?.user;

      if (!currentUser) {
        router.replace("/login");
        return;
      }

      if (currentUser.role !== "admin") {
        router.replace(
          `/dashboard/${currentUser.role || "buyer"}`
        );
        return;
      }

      const result = await api("/api/sellers/applications");

      if (!result?.success || !Array.isArray(result.applications)) {
        throw new Error(
          result?.message || "Failed to load seller applications."
        );
      }

      setApplications(result.applications);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  // Statistics
  const stats = useMemo(() => ({
    total: applications.length,
    pending: applications.filter(
      (item) => item.status === "pending"
    ).length,
    approved: applications.filter(
      (item) => item.status === "approved"
    ).length,
    rejected: applications.filter(
      (item) => item.status === "rejected"
    ).length,
  }), [applications]);

  // Search and filter
  const filteredApplications = useMemo(() => {
    return applications.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (item.storeName || "").toLowerCase().includes(searchText) ||
        (item.contactEmail || "").toLowerCase().includes(searchText) ||
        String(item.userId || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" ||
        item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  // Format date
  function formatDate(date) {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  // Status style
  function getStatusStyle(status) {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-700";
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  }

  // Approve or reject application
  async function handleDecision(application, decision) {
    if (processingId) return;

    let reason = "";

    if (decision === "approved") {
      const confirmed = window.confirm(
        `Are you sure you want to approve "${application.storeName}"?`
      );

      if (!confirmed) return;
    }

    if (decision === "rejected") {
      const input = window.prompt(
        "Enter the reason for rejecting this application:"
      );

      if (input === null) return;

      reason = input.trim();

      if (!reason) {
        window.alert("Please provide a rejection reason.");
        return;
      }
    }

    try {
      setProcessingId(String(application._id));
      setError("");

      const result = await api(
        `/api/sellers/applications/${application._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            decision,
            reason,
          }),
        }
      );

      if (!result?.success) {
        throw new Error(
          result?.message || `Application ${decision} failed.`
        );
      }

      await loadApplications();

      window.alert(
        result.message || `Application ${decision} successfully.`
      );
    } catch (err) {
      setError(err.message || "Unable to process application.");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAF9]">
      <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-10">

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard/admin"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-orange-600"
            >
              ← Back to Dashboard
            </Link>

            <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Administration Panel
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Seller Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Review and manage PixelMart seller applications.
            </p>
          </div>

          <button
            type="button"
            onClick={loadApplications}
            disabled={loading || !!processingId}
            className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-50"
          >
            ↻ Refresh Applications
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="font-bold text-red-700">
              Something went wrong
            </p>
            <p className="mt-1 text-sm text-red-600">
              {error}
            </p>
            <button
              onClick={loadApplications}
              className="mt-3 text-sm font-bold text-red-700 underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Applications",
              value: stats.total,
              icon: "▤",
              color: "bg-orange-50 text-orange-600",
            },
            {
              title: "Pending",
              value: stats.pending,
              icon: "◷",
              color: "bg-amber-50 text-amber-600",
            },
            {
              title: "Approved",
              value: stats.approved,
              icon: "✓",
              color: "bg-green-50 text-green-600",
            },
            {
              title: "Rejected",
              value: stats.rejected,
              icon: "✕",
              color: "bg-red-50 text-red-600",
            },
          ].map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-500">
                  {stat.title}
                </p>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${stat.color}`}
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

        {/* APPLICATION TABLE */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          {/* FILTERS */}
          <div className="border-b border-gray-100 p-5 sm:p-6">
            <h2 className="text-xl font-extrabold text-gray-900">
              Seller Applications
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review store details and application status.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search store, email or user ID..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-orange-400"
              >
                <option value="all">All Applications</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-20 animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="text-5xl text-gray-300">▤</div>

              <h3 className="mt-4 text-lg font-bold text-gray-900">
                No Applications Found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                There are no applications matching your filters.
              </p>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-6 py-4">Store Information</th>
                      <th className="px-6 py-4">Contact Email</th>
                      <th className="px-6 py-4">Application Date</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredApplications.map((item) => {
                      const isProcessing =
                        processingId === String(item._id);

                      return (
                        <tr
                          key={item._id}
                          className="transition hover:bg-orange-50/30"
                        >
                          <td className="px-6 py-5">
                            <p className="font-bold text-gray-900">
                              {item.storeName}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              User ID: {String(item.userId)}
                            </p>

                            <p className="mt-2 max-w-xs text-xs leading-5 text-gray-500">
                              {item.description}
                            </p>
                          </td>

                          <td className="break-all px-6 py-5 text-sm text-gray-600">
                            {item.contactEmail}
                          </td>

                          <td className="whitespace-nowrap px-6 py-5 text-sm text-gray-500">
                            {formatDate(item.createdAt)}
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(item.status)}`}
                            >
                              {item.status}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            {item.status === "pending" ? (
                              <div className="flex flex-wrap gap-2">
                                <button
                                  disabled={!!processingId}
                                  onClick={() =>
                                    handleDecision(item, "approved")
                                  }
                                  className="rounded-lg bg-green-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
                                >
                                  {isProcessing ? "Processing..." : "Approve"}
                                </button>

                                <button
                                  disabled={!!processingId}
                                  onClick={() =>
                                    handleDecision(item, "rejected")
                                  }
                                  className="rounded-lg bg-red-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-600 disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs font-semibold text-gray-400">
                                Reviewed
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* MOBILE / TABLET CARDS */}
              <div className="grid gap-4 p-4 lg:hidden">
                {filteredApplications.map((item) => {
                  const isProcessing =
                    processingId === String(item._id);

                  return (
                    <article
                      key={item._id}
                      className="rounded-xl border border-gray-200 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-extrabold text-gray-900">
                            {item.storeName}
                          </h3>

                          <p className="mt-1 break-all text-sm text-gray-500">
                            {item.contactEmail}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(item.status)}`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="mt-4 rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-bold uppercase text-gray-400">
                          Store Description
                        </p>

                        <p className="mt-2 text-sm leading-6 text-gray-600">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-4 space-y-1 text-xs text-gray-500">
                        <p>
                          User ID: {String(item.userId)}
                        </p>
                        <p>
                          Applied: {formatDate(item.createdAt)}
                        </p>
                      </div>

                      {item.status === "pending" && (
                        <div className="mt-5 grid grid-cols-2 gap-3">
                          <button
                            disabled={!!processingId}
                            onClick={() =>
                              handleDecision(item, "approved")
                            }
                            className="rounded-lg bg-green-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
                          >
                            {isProcessing ? "Processing..." : "Approve"}
                          </button>

                          <button
                            disabled={!!processingId}
                            onClick={() =>
                              handleDecision(item, "rejected")
                            }
                            className="rounded-lg bg-red-500 px-3 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      )}

                      {item.status === "rejected" && item.reason && (
                        <p className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                          <strong>Rejection Reason:</strong> {item.reason}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}

          {/* FOOTER */}
          {!loading && (
            <div className="border-t border-gray-100 bg-gray-50 px-6 py-4">
              <p className="text-sm font-semibold text-gray-600">
                Showing {filteredApplications.length} of {applications.length} applications
              </p>
            </div>
          )}
        </section>

        {/* BACK */}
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
