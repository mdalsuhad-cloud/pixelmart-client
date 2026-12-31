
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { API } from "@/lib/api";

async function getFeatured() {
  try {
    const r = await fetch(`${API}/api/products/featured`, {
      next: { revalidate: 60 },
    });

    if (!r.ok) return [];

    const d = await r.json();
    return d.products || [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const products = await getFeatured();

  return (
    <main className="overflow-hidden bg-[#FAFAF9]">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-white">
        {/* Background decoration */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-orange-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-orange-50 blur-3xl" />

        <div className="container relative mx-auto px-4 py-20 sm:px-6 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-4xl text-center">

            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-bold text-orange-700">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              The Creative Goods Marketplace
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-7xl">
              Discover digital assets that{" "}
              <span className="text-orange-600">
                bring ideas to life.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-500 sm:text-lg">
              Explore thoughtful templates, UI kits, graphics, source code
              and creative resources from independent creators.
            </p>

            {/* Search */}
            <form
              className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-2 shadow-xl shadow-gray-200/50 sm:flex-row"
              action="/explore"
            >
              <div className="flex flex-1 items-center gap-3 px-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-gray-400"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>

                <input
                  name="search"
                  placeholder="Search templates, UI kits, creators..."
                  className="h-12 w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-orange-600 px-7 py-3 font-bold text-white transition hover:bg-orange-700 hover:shadow-lg hover:shadow-orange-200"
              >
                Search Assets →
              </button>
            </form>

            <div className="mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/explore"
                className="rounded-xl bg-orange-600 px-7 py-3.5 font-bold text-white transition hover:bg-orange-700"
              >
                Explore All Products
              </Link>

              <Link
                href="/become-seller"
                className="rounded-xl border border-gray-200 bg-white px-7 py-3.5 font-bold text-gray-700 transition hover:border-orange-300 hover:text-orange-600"
              >
                Start Selling
              </Link>
            </div>

            <p className="mt-8 text-xs font-medium tracking-wide text-gray-400">
              TEMPLATES · UI KITS · GRAPHICS · SOURCE CODE · DIGITAL ASSETS
            </p>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="container mx-auto px-4 py-20 sm:px-6 lg:py-24">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-orange-600">
              Curated for you
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Featured Products
            </h2>

            <p className="mt-3 text-gray-500">
              Discover creative resources selected for your next project.
            </p>
          </div>

          <Link
            href="/explore"
            className="font-bold text-orange-600 transition hover:text-orange-700"
          >
            Explore Marketplace
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 6).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <div className="text-4xl">◈</div>

            <h3 className="mt-4 text-xl font-bold text-gray-800">
              No featured products yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-gray-500">
              New creator collections are on their way. Explore the
              marketplace to discover available products.
            </p>

            <Link
              href="/explore"
              className="mt-6 inline-flex rounded-xl bg-orange-600 px-6 py-3 font-bold text-white transition hover:bg-orange-700"
            >
              Explore Products
            </Link>
          </div>
        )}
      </section>

      {/* FEATURES */}
      <section className="border-y border-gray-100 bg-white py-20 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-orange-600">
              Made for Makers
            </span>

            <h2 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Everything you need to create your next great thing.
            </h2>

            <p className="mt-4 leading-7 text-gray-500">
              A marketplace designed to make discovering and selling
              digital products simple.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">

            <article className="rounded-2xl border border-gray-100 bg-[#FAFAF9] p-8 transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/50">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                🔒
              </div>

              <h3 className="mt-6 text-xl font-bold text-gray-900">
                Secure Purchases
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-500">
                Payments are verified by the server before a purchase
                is marked complete.
              </p>
            </article>

            <article className="rounded-2xl border border-gray-100 bg-[#FAFAF9] p-8 transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/50">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                ⚡
              </div>

              <h3 className="mt-6 text-xl font-bold text-gray-900">
                Instant Downloads
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-500">
                Purchased files are delivered through secure,
                time-limited access.
              </p>
            </article>

            <article className="rounded-2xl border border-gray-100 bg-[#FAFAF9] p-8 transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/50">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                🚀
              </div>

              <h3 className="mt-6 text-xl font-bold text-gray-900">
                Creator-First Tools
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-500">
                Publish your work, track sales and understand
                your audience.
              </p>
            </article>

          </div>
        </div>
      </section>

      {/* SELLER CTA */}
      <section className="container mx-auto px-4 py-20 sm:px-6 lg:py-24">
        <div className="relative overflow-hidden rounded-3xl bg-gray-900 px-7 py-16 text-center sm:px-12 lg:py-20">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <span className="rounded-full border border-orange-400/30 bg-orange-500/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-orange-400">
              For Independent Creators
            </span>

            <h2 className="mt-7 text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              Turn your next great asset into a{" "}
              <span className="text-orange-500">product.</span>
            </h2>

            <p className="mt-5 leading-8 text-gray-400">
              Apply to become a PixelMart seller and share your work
              with a community of makers.
            </p>

            <Link
              href="/become-seller"
              className="mt-8 inline-flex rounded-xl bg-orange-600 px-8 py-4 font-bold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-500 hover:shadow-orange-500/20"
            >
              Become a Seller →
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
