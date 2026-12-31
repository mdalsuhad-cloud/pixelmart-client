
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { api } from "@/lib/api";

export default function Explore() {
  const params = useSearchParams();

  const [search, setSearch] = useState(params.get("search") || "");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);

  const [data, setData] = useState({
    products: [],
    totalPages: 1,
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setSearch(params.get("search") || "");
    setPage(1);
  }, [params]);

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    setLoading(true);
    setError("");

    const q = new URLSearchParams({
      search,
      category,
      sort,
      page: String(page),
      limit: "12",
    });

    api(`/api/products?${q}`, {
      signal: controller.signal,
    })
      .then((d) => {
        if (active) {
          setData({
            products: d.products || [],
            totalPages: d.totalPages || 1,
            total: d.total || 0,
          });
        }
      })
      .catch((e) => {
        if (active && e.name !== "AbortError") {
          setError(e.message || "Failed to load products.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [search, category, sort, page]);

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setSort("recent");
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-[#FAFAF9]">

      {/* PAGE HEADER */}
      <section className="border-b border-gray-100 bg-white">
        <div className="container mx-auto px-4 py-14 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">

            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-orange-700">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              PixelMart Marketplace
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
              Explore Digital{" "}
              <span className="text-orange-600">Products.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-gray-500">
              Discover premium templates, UI kits, graphics, source code
              and creative resources from talented independent creators.
            </p>
          </div>
        </div>
      </section>

      {/* MARKETPLACE CONTENT */}
      <section className="container mx-auto px-4 py-12 sm:px-6 lg:py-16">

        {/* FILTER PANEL */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Find your perfect asset
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Search and filter our digital collections.
              </p>
            </div>

            <button
              onClick={clearFilters}
              className="text-left text-sm font-semibold text-orange-600 transition hover:text-orange-700 sm:text-right"
            >
              Clear all filters ↗
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

            {/* SEARCH */}
            <div className="relative lg:col-span-2">
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500">
                Search products
              </label>

              <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 transition focus-within:border-orange-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-orange-50">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 text-gray-400"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>

                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search templates, UI kits, graphics..."
                  className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* CATEGORY */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500">
                Category
              </label>

              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-medium text-gray-700 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-50"
              >
                <option value="">All categories</option>
                <option value="templates">Templates</option>
                <option value="ui-kits">UI Kits</option>
                <option value="graphics">Graphics</option>
                <option value="source-code">Source Code</option>
                <option value="ebooks">E-books</option>
              </select>
            </div>

            {/* SORT */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500">
                Sort by
              </label>

              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-medium text-gray-700 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-50"
              >
                <option value="recent">Recently added</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="popular">Best Selling</option>
              </select>
            </div>
          </div>
        </div>

        {/* PRODUCT HEADER */}
        <div className="mb-7 mt-12 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Discover & Create
            </span>

            <h2 className="mt-2 text-2xl font-extrabold text-gray-900">
              All Digital Products
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {loading
                ? "Finding products..."
                : `${data.total} products found`}
            </p>
          </div>

          {!loading && (
            <span className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-600">
              Page {page} of {data.totalPages}
            </span>
          )}
        </div>

        {/* LOADING STATE */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white"
              >
                <div className="aspect-[4/3] animate-pulse bg-gray-100" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-gray-100" />
                  <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
                  <div className="h-10 w-full animate-pulse rounded-xl bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (

          /* ERROR STATE */
          <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-16 text-center">
            <div className="text-4xl">⚠️</div>

            <h3 className="mt-4 text-xl font-bold text-gray-900">
              Unable to load products
            </h3>

            <p className="mt-2 text-sm text-red-600">{error}</p>

            <button
              onClick={() => setPage((p) => p)}
              className="mt-6 rounded-xl bg-orange-600 px-6 py-3 font-bold text-white transition hover:bg-orange-700"
            >
              Try again
            </button>
          </div>

        ) : data.products.length > 0 ? (

          /* PRODUCT GRID */
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>

            {/* PAGINATION */}
            {data.totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-4">

                <button
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((p) => p - 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-700 transition hover:border-orange-300 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ← Previous
                </button>

                <span className="rounded-xl bg-orange-50 px-5 py-3 text-sm font-bold text-orange-700">
                  {page} / {data.totalPages}
                </span>

                <button
                  disabled={page >= data.totalPages}
                  onClick={() => {
                    setPage((p) => p + 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next →
                </button>

              </div>
            )}
          </>

        ) : (

          /* EMPTY STATE */
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-4xl">
              ◈
            </div>

            <h3 className="mt-6 text-2xl font-extrabold text-gray-900">
              No matching products yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              We couldn't find any products matching your search.
              Try another keyword or remove some filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-7 rounded-xl bg-orange-600 px-7 py-3.5 font-bold text-white transition hover:bg-orange-700"
            >
              Clear Filters
            </button>
          </div>
        )}

      </section>
    </main>
  );
}
