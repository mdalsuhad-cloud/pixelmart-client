
import Link from "next/link";

export default function ProductCard({ product }) {
  const price = Number(product.discountPrice ?? product.price ?? 0);
  const originalPrice = Number(product.price ?? 0);

  const hasDiscount =
    product.discountPrice != null &&
    Number(product.discountPrice) < originalPrice;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/50">

      {/* PRODUCT IMAGE */}
      <Link
        href={`/products/${product._id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-orange-50"
      >
        {product.thumbnailUrl ? (
          <img
            src={product.thumbnailUrl}
            alt={product.name || "Digital product"}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-orange-400">
            <span className="text-5xl">◈</span>
            <span className="text-sm font-bold">Digital Asset</span>
          </div>
        )}

        {/* CATEGORY */}
        <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-xs font-bold capitalize text-orange-700 shadow-sm">
          {product.category || "Digital Asset"}
        </span>

        {/* DISCOUNT */}
        {hasDiscount && (
          <span className="absolute right-4 top-4 rounded-full bg-orange-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
            Sale
          </span>
        )}
      </Link>

      {/* PRODUCT CONTENT */}
      <div className="flex flex-1 flex-col p-5">

        {/* CATEGORY + RATING */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="truncate text-xs font-bold uppercase tracking-wider text-gray-400">
            {product.category || "Digital Product"}
          </span>

          <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-gray-700">
            <span className="text-amber-400">★</span>
            {Number(product.averageRating || 0).toFixed(1)}
          </span>
        </div>

        {/* PRODUCT NAME */}
        <Link href={`/products/${product._id}`}>
          <h3 className="line-clamp-2 min-h-14 text-lg font-extrabold leading-7 text-gray-900 transition-colors group-hover:text-orange-600">
            {product.name || "Untitled Product"}
          </h3>
        </Link>

        {/* DESCRIPTION */}
        <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-gray-500">
          {product.shortDescription ||
            "A carefully crafted digital resource to bring your next idea to life."}
        </p>

        {/* PRICE + BUTTON */}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-gray-100 pt-5">

          <div>
            <span className="mb-1 block text-xs font-medium text-gray-400">
              Price
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-xl font-extrabold text-gray-900">
                ${price.toFixed(2)}
              </strong>

              {hasDiscount && (
                <span className="text-sm text-gray-400 line-through">
                  ${originalPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <Link
            href={`/products/${product._id}`}
            className="shrink-0 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-700 hover:shadow-lg hover:shadow-orange-200"
          >
            View Details →
          </Link>
        </div>
      </div>
    </article>
  );
}
