import "./globals.css";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export const metadata = {
  title: "PixelMart | Digital Product Marketplace",
  description:
    "Discover and sell premium digital assets from independent creators.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#FAFAF9] text-gray-900">
        <Navbar />

        <main className="flex-1">{children}</main>

        <footer className="border-t border-gray-200 bg-white py-10">
          <div className="container mx-auto px-4">
            <h2 className="mb-3 text-2xl font-bold text-orange-600">
              ◈ PixelMart
            </h2>
            <div className="mb-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-gray-600">
              <Link href="/explore" className="hover:text-orange-600">Explore</Link>
              <Link href="/about" className="hover:text-orange-600">About</Link>
              <Link href="/contact" className="hover:text-orange-600">Contact</Link>
              <Link href="/privacy-policy" className="hover:text-orange-600">Privacy</Link>
              <Link href="/terms" className="hover:text-orange-600">Terms</Link>
            </div>

            <p className="border-t border-gray-100 pt-5 text-sm text-gray-400">
              © {new Date().getFullYear()} PixelMart. All rights reserved.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}