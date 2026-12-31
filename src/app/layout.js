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

        <footer className="border-t border-gray-200 bg-white py-4">
            <div className="container mx-auto px-4">

              {/* FOOTER TOP ROW */}
              <div className="flex flex-col items-center justify-between gap-5 md:flex-row">

                {/* LOGO */}
                <Link
                    href="/"
                    className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-gray-900"
                  >
                    <span className="text-3xl text-orange-600">◈</span>
                    Pixel<span className="text-orange-600">Mart</span>
                  </Link>

                {/* FOOTER LINKS */}
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm font-medium text-gray-600">
                  <Link href="/explore" className="transition hover:text-orange-600">
                    Explore
                  </Link>

                  <Link href="/about" className="transition hover:text-orange-600">
                    About
                  </Link>

                  <Link href="/contact" className="transition hover:text-orange-600">
                    Contact
                  </Link>

                  <Link href="/privacy-policy" className="transition hover:text-orange-600">
                    Privacy
                  </Link>

                  <Link href="/terms" className="transition hover:text-orange-600">
                    Terms
                  </Link>
                </div>

              </div>

              {/* COPYRIGHT BOTTOM */}
              <div className="mt-5 border-t border-gray-100 pt-5 text-center">
                <p className="text-sm text-gray-400">
                  © {new Date().getFullYear()} PixelMart. All rights reserved.
                </p>
              </div>

            </div>
          </footer>
      </body>
    </html>
  );
}