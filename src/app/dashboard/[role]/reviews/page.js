
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const navigation = [
  { name: "Overview", icon: "◈", path: "/dashboard/buyer" },
  { name: "Purchases", icon: "▤", path: "/dashboard/buyer/purchases" },
  { name: "Reviews", icon: "☆", path: "/dashboard/buyer/reviews" },
  { name: "Profile", icon: "♙", path: "/dashboard/buyer/profile" },
];

function formatDate(date) {
  if (!date) return "Date unavailable";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "Date unavailable";

  return value.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Stars({ rating = 0, interactive = false, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(star)}
          aria-label={`${star} star`}
          className={`text-2xl ${
            star <= rating ? "text-yellow-400" : "text-gray-300"
          } ${interactive ? "cursor-pointer hover:scale-110" : "cursor-default"}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function ReviewsPage() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [eligibleProducts, setEligibleProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        setLoading(true);
        setError("");

        const sessionResult = await authClient.getSession();
        const currentUser = sessionResult?.data?.user;

        if (!currentUser) {
          router.replace("/login");
          return;
        }

        if (!active) return;

        if (currentUser.role !== "buyer") {
          router.replace(
            `/dashboard/${currentUser.role || "buyer"}`
          );
          return;
        }

        if (params.role !== "buyer") {
          router.replace("/dashboard/buyer");
          return;
        }

        setUser(currentUser);

        const result = await api("/api/reviews/my");

        if (!active) return;

        setReviews(result.reviews || []);
        setEligibleProducts(result.eligibleProducts || []);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load reviews.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [params.role, router]);

  async function refreshReviews() {
    const result = await api("/api/reviews/my");

    setReviews(result.reviews || []);
    setEligibleProducts(result.eligibleProducts || []);
  }

  async function handleSubmitReview(event) {
    event.preventDefault();

    if (!selectedProduct) return;

    if (!comment.trim()) {
      setError("Please write your review.");
      return;
    }

    if (comment.trim().length > 1000) {
      setError("Review cannot exceed 1000 characters.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await api("/api/reviews", {
        method: "POST",
        body: {
          productId: selectedProduct.productId,
          rating,
          comment: comment.trim(),
        },
      });

      setSuccess("Your review has been submitted successfully.");

      setSelectedProduct(null);
      setRating(5);
      setComment("");

      await refreshReviews();
    } catch (err) {
      setError(err.message || "Unable to submit your review.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    try {
      await authClient.signOut();
      router.replace("/");
    } catch (err) {
      setError(err.message || "Logout failed.");
    }
  }

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  return (
    <main className="min-h-screen bg-[#FAFAF9]">

      {/* MOBILE HEADER */}
      <div className="sticky top-16 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-4 lg:hidden">
        <Link href="/" className="text-xl font-extrabold text-gray-900">
          <span className="text-orange-600">◈</span> PixelMart
        </Link>

        <button
          type="button"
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
              Buyer Workspace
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
            {navigation.map((item) => {
              const active = pathname === item.path;

              return (
                <Link
                  key={item.name}
                  href={item.path}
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
            <button
              type="button"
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

          {/* PAGE TITLE */}
          <div className="mb-9">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Buyer Workspace
            </span>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              My Reviews
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              Welcome {user?.name || "Buyer"}. Manage your product reviews and ratings.
            </p>
          </div>

          {/* SUMMARY CARDS */}
          <div className="mb-9 grid gap-5 sm:grid-cols-3">

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-gray-500">
                Total Reviews
              </p>

              <strong className="mt-4 block text-3xl font-extrabold text-gray-900">
                {loading ? "—" : reviews.length}
              </strong>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-gray-500">
                Average Rating
              </p>

              <strong className="mt-4 block text-3xl font-extrabold text-orange-600">
                {loading ? "—" : averageRating}
                <span className="ml-2 text-yellow-400">★</span>
              </strong>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-gray-500">
                Products to Review
              </p>

              <strong className="mt-4 block text-3xl font-extrabold text-green-600">
                {loading ? "—" : eligibleProducts.length}
              </strong>
            </article>
          </div>

          {/* ALERTS */}
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
              ✓ {success}
            </div>
          )}

          {/* PRODUCTS TO REVIEW */}
          <section className="mb-9 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-6">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900">
                  Products to Review
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Your successfully purchased products.
                </p>
              </div>

              <Link
                href="/explore"
                className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
              >
                Explore Products
              </Link>
            </div>

            {loading ? (
              <div className="space-y-4 p-6">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-24 animate-pulse rounded-xl bg-gray-100"
                  />
                ))}
              </div>
            ) : eligibleProducts.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-5xl text-gray-300">☆</div>

                <h3 className="mt-4 text-xl font-bold text-gray-900">
                  No Products to Review
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Products from your paid and completed orders will appear here.
                </p>

                <Link
                  href="/explore"
                  className="mt-6 inline-block rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white hover:bg-orange-600"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {eligibleProducts.map((product) => (
                  <article
                    key={product.productId}
                    className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      {product.thumbnailUrl ? (
                        <img
                          src={product.thumbnailUrl}
                          alt={product.productName || "Product"}
                          className="h-20 w-20 shrink-0 rounded-xl border border-gray-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-3xl text-orange-500">
                          ◈
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-gray-900">
                          {product.productName}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          {product.category || "Digital Product"}
                        </p>

                        <p className="mt-2 text-xs text-gray-400">
                          Purchased: {formatDate(product.purchasedAt)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProduct(product);
                        setRating(5);
                        setComment("");
                        setError("");
                        setSuccess("");
                      }}
                      className="shrink-0 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                    >
                      Write Review
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* REVIEW FORM */}
          {selectedProduct && (
            <section className="mb-9 rounded-2xl border border-orange-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                    Write a Review
                  </span>

                  <h2 className="mt-2 text-xl font-extrabold text-gray-900">
                    {selectedProduct.productName}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-lg px-3 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="mt-6">

                <label className="text-sm font-bold text-gray-700">
                  Your Rating
                </label>

                <div className="mt-2">
                  <Stars
                    rating={rating}
                    interactive={true}
                    onChange={setRating}
                  />
                </div>

                <label
                  htmlFor="review-comment"
                  className="mt-6 block text-sm font-bold text-gray-700"
                >
                  Your Experience
                </label>

                <textarea
                  id="review-comment"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  rows={5}
                  maxLength={1000}
                  required
                  placeholder="Share your experience with this product..."
                  className="mt-2 w-full rounded-xl border border-gray-200 p-4 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />

                <div className="mt-2 flex justify-between text-xs text-gray-400">
                  <span>Maximum 1000 characters</span>
                  <span>{comment.length}/1000</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !comment.trim()}
                  className="mt-5 rounded-xl bg-orange-500 px-7 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </section>
          )}

          {/* SUBMITTED REVIEWS */}
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            <div className="border-b border-gray-100 p-6">
              <h2 className="text-xl font-extrabold text-gray-900">
                My Submitted Reviews
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                All your submitted product ratings and feedback.
              </p>
            </div>

            {loading ? (
              <div className="space-y-4 p-6">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-28 animate-pulse rounded-xl bg-gray-100"
                  />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-5xl text-gray-300">☆</div>

                <h3 className="mt-4 text-xl font-bold text-gray-900">
                  No Reviews Yet
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Your submitted reviews will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {reviews.map((review, index) => (
                  <article
                    key={review._id || index}
                    className="p-6 transition hover:bg-gray-50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {review.productName || "Product"}
                        </h3>

                        <div className="mt-2">
                          <Stars rating={Number(review.rating || 0)} />
                        </div>
                      </div>

                      <span className="text-xs text-gray-400">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>

                    <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}

            {!loading && reviews.length > 0 && (
              <div className="border-t border-gray-100 bg-gray-50 px-6 py-4">
                <p className="text-sm font-bold text-gray-700">
                  Showing {reviews.length} review(s)
                </p>
              </div>
            )}
          </section>

        </section>
      </div>
    </main>
  );
}
