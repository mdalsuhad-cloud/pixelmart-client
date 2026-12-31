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
    <main className="page container">
      <form className="form" onSubmit={submit}>
        <span className="eyebrow">Creator programme</span>
        <h1>Become a seller</h1>
        <p className="muted">
          Tell us about your store. Applications are reviewed by PixelMart
          administrators.
        </p>
        {["storeName", "description", "contactEmail"].map((k) => (
          <label className="field" key={k}>
            {k === "storeName"
              ? "Store name"
              : k === "description"
                ? "Store description"
                : "Contact email"}
            {k === "description" ? (
              <textarea
                required
                rows="4"
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              />
            ) : (
              <input
                required
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              />
            )}
          </label>
        ))}
        <button className="button">Submit application</button>
        {message && <p>{message}</p>}
      </form>
    </main>
  );
}
