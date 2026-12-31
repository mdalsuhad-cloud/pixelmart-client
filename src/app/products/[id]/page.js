import { API } from "@/lib/api";
import Link from "next/link";
async function getProduct(id) {
  try {
    const r = await fetch(`${API}/api/products/${id}`, { cache: "no-store" });
    if (!r.ok) return null;
    return (await r.json()).product;
  } catch {
    return null;
  }
}
export default async function ProductDetails({ params }) {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p)
    return (
      <main className="page container">
        <h1>Product not found</h1>
        <Link href="/explore">Back to explore</Link>
      </main>
    );
  return (
    <main className="page container">
      <div className="grid" style={{ gridTemplateColumns: "1.2fr 1fr" }}>
        <div className="thumb" style={{ height: 420 }}>
          {p.thumbnailUrl ? (
            <img src={p.thumbnailUrl} alt={p.name} />
          ) : (
            <span>Digital Preview</span>
          )}
        </div>
        <div>
          <span className="eyebrow">{p.category}</span>
          <h1>{p.name}</h1>
          <p>{p.description || p.shortDescription}</p>
          <h2>${p.discountPrice ?? p.price}</h2>
          <p className="muted">
            By {p.sellerName || "PixelMart Creator"} · ★{" "}
            {p.averageRating || "New"}
          </p>
          <Link
            className="button"
            href={`/login?callbackURL=/checkout?productId=${p._id}`}
          >
            Buy now
          </Link>
          <p className="muted">
            Purchases are securely verified before download access is granted.
          </p>
        </div>
      </div>
    </main>
  );
}
