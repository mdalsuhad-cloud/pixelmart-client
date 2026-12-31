
"use client";

import { useState } from "react";
import { api } from "@/lib/api";

export default function BecomeSeller() {
  const [form, setForm] = useState({
    storeName: "",
    description: "",
    contactEmail: "",
  });

  const [message, setMessage] = useState("");

  async function submit(e) {
    e.preventDefault();

    try {
      const d = await api("/api/sellers/apply", {
        method: "POST",
        body: JSON.stringify(form),
      });

      setMessage(d.message || "Application submitted.");
    } catch (e) {
      setMessage(e.message);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAF9] px-4 py-12 sm:px-6 lg:py-16">

      <div className="mx-auto max-w-3xl">

        {/* PAGE HEADING */}
        <div className="mb-10 text-center">
          <span className="inline-flex rounded-full bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-orange-600">
            Creator Programme
          </span>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
            Become a <span className="text-orange-600">Seller</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
            Tell us about your store. Applications are reviewed by
            PixelMart administrators.
          </p>
        </div>

        {/* FORM CARD */}
        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl">

          {/* CARD HEADER */}
          <div className="relative overflow-hidden bg-gradient-to-r from-orange-500 to-amber-400 px-6 py-7 sm:px-10">
            <div className="absolute -right-8 -top-12 text-9xl font-black text-white/10">
              ◈
            </div>

            <div className="relative z-10">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-2xl text-white">
                ◈
              </div>

              <h2 className="text-2xl font-extrabold text-white">
                Store Information
              </h2>

              <p className="mt-2 text-sm text-white/85">
                Complete the form below to apply as a PixelMart seller.
              </p>
            </div>
          </div>

          {/* FORM BODY */}
          <form onSubmit={submit} className="space-y-6 p-6 sm:p-10">

            {/* STORE NAME */}
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-gray-700">
                Store Name <span className="text-red-500">*</span>
              </span>

              <input
                type="text"
                required
                placeholder="Enter your store name"
                value={form.storeName}
                onChange={(e) =>
                  setForm({ ...form, storeName: e.target.value })
                }
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
              />
            </label>

            {/* DESCRIPTION */}
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-gray-700">
                Store Description <span className="text-red-500">*</span>
              </span>

              <textarea
                required
                rows="4"
                placeholder="Tell us about your store and the products you want to sell..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
              />
            </label>

            {/* CONTACT EMAIL */}
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-gray-700">
                Contact Email <span className="text-red-500">*</span>
              </span>

              <input
                type="email"
                required
                placeholder="Enter your contact email"
                value={form.contactEmail}
                onChange={(e) =>
                  setForm({ ...form, contactEmail: e.target.value })
                }
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
              />
            </label>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-orange-600"
            >
              Submit Application
              <span className="text-lg">→</span>
            </button>

            {/* RESPONSE MESSAGE */}
            {message && (
              <div className="rounded-xl border border-orange-100 bg-orange-50 p-4 text-sm font-medium text-orange-700">
                {message}
              </div>
            )}

          </form>
        </div>

        {/* BOTTOM NOTE */}
        <p className="mt-7 text-center text-xs text-gray-400">
          Your application will be reviewed by PixelMart administrators.
        </p>

      </div>
    </main>
  );
}
