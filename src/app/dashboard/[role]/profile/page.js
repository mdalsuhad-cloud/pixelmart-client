
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const navigation = [
  { name: "Overview", icon: "◈", path: "/dashboard/buyer" },
  { name: "Purchases", icon: "▤", path: "/dashboard/buyer/purchases" },
  { name: "Reviews", icon: "☆", path: "/dashboard/buyer/reviews" },
  { name: "Profile", icon: "♙", path: "/dashboard/buyer/profile" },
];

export default function ProfilePage() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const displayName = user?.name || "Buyer";

  // LOAD PROFILE
  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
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
        setName(currentUser.name || "");
        setEmail(currentUser.email || "");
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load profile.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [params.role, router]);

  // UPDATE PROFILE
  async function handleUpdateProfile(event) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Name cannot be empty.");
      return;
    }

    if (trimmedName.length > 100) {
      setError("Name cannot exceed 100 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const result = await authClient.updateUser({
        name: trimmedName,
      });

      if (result?.error) {
        throw new Error(
          result.error.message || "Unable to update profile."
        );
      }

      const sessionResult = await authClient.getSession();
      const updatedUser = sessionResult?.data?.user;

      if (updatedUser) {
        setUser(updatedUser);
        setName(updatedUser.name || trimmedName);
        setEmail(updatedUser.email || email);
      } else {
        setUser((previous) => ({
          ...previous,
          name: trimmedName,
        }));
      }

      setEditing(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.message || "Profile update failed.");
    } finally {
      setSaving(false);
    }
  }

  // CANCEL EDIT
  function handleCancelEdit() {
    setName(user?.name || "");
    setEditing(false);
    setError("");
    setSuccess("");
  }

  // LOGOUT
  async function handleLogout() {
    try {
      setError("");
      await authClient.signOut();
      router.replace("/");
    } catch (err) {
      setError(err.message || "Logout failed.");
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAF9]">

      {/* MOBILE HEADER */}
      <div className="sticky top-16 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-4 lg:hidden">
        <Link
          href="/"
          className="text-xl font-extrabold text-gray-900"
        >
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

        {/* MAIN CONTENT */}
        <section className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">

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

          {/* LOADING */}
          {loading ? (
            <div className="mx-auto max-w-4xl animate-pulse overflow-hidden rounded-3xl border border-gray-200 bg-white">
              <div className="h-40 bg-gray-200" />
              <div className="space-y-5 p-8">
                <div className="h-8 w-1/3 rounded bg-gray-200" />
                <div className="h-16 rounded-xl bg-gray-200" />
                <div className="h-16 rounded-xl bg-gray-200" />
              </div>
            </div>
          ) : user ? (

            /* PREMIUM PROFILE CARD */
            <div className="mx-auto max-w-4xl">

              <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-lg">

                {/* CARD HEADER */}
                <div className="relative overflow-hidden bg-gradient-to-r from-orange-500 via-orange-500 to-amber-400 px-6 py-10 sm:px-10">
                  <div className="absolute right-8 top-5 text-8xl font-black text-white/10">
                    ◈
                  </div>

                  <p className="text-sm font-bold uppercase tracking-[3px] text-white/80">
                    PixelMart Account
                  </p>

                  <h2 className="mt-2 text-3xl font-extrabold text-white">
                    My Profile
                  </h2>

                  <p className="mt-2 text-sm text-white/80">
                    Manage your personal information.
                  </p>
                </div>

             {/* ROUND PROFILE PHOTO */}
                    <div className="border-b border-gray-100 px-6 py-6 sm:px-10">

                    <div className="flex flex-wrap items-center justify-between gap-4">

                        {/* PROFILE IMAGE */}
                        <div className="h-32 w-32 shrink-0 overflow-hidden rounded-full border-4 border-white bg-orange-100 shadow-xl">
                        {user.image ? (
                            <img
                            src={user.image}
                            alt={displayName}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-5xl font-extrabold text-orange-600">
                            {displayName.charAt(0).toUpperCase()}
                            </div>
                        )}
                        </div>

                        <span className="rounded-full bg-green-50 px-4 py-2 text-xs font-bold text-green-700">
                        ● Active Account
                        </span>

                    </div>

                    <h3 className="mt-5 text-2xl font-extrabold text-gray-900">
                        {displayName}
                    </h3>

                    <p className="mt-1 break-all text-sm text-gray-500">
                        {user.email}
                    </p>

                    <span className="mt-4 inline-flex rounded-lg bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-orange-600">
                        {user.role || "Buyer"}
                    </span>

                    </div>

                {/* PROFILE INFORMATION */}
                <div className="p-6 sm:p-10">

                  <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

                    <div>
                      <h3 className="text-xl font-extrabold text-gray-900">
                        Profile Information
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        Your personal account details.
                      </p>
                    </div>

                    {!editing && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(true);
                          setError("");
                          setSuccess("");
                        }}
                        className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                      >
                        ✎ Edit Profile
                      </button>
                    )}

                  </div>

                  {/* EDIT FORM */}
                  {editing ? (
                    <form
                      onSubmit={handleUpdateProfile}
                      className="space-y-5"
                    >

                      <div>
                        <label
                          htmlFor="profile-name"
                          className="mb-2 block text-sm font-bold text-gray-700"
                        >
                          Full Name
                        </label>

                        <input
                          id="profile-name"
                          type="text"
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          maxLength={100}
                          required
                          placeholder="Enter your name"
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="profile-email"
                          className="mb-2 block text-sm font-bold text-gray-700"
                        >
                          Email Address
                        </label>

                        <input
                          id="profile-email"
                          type="email"
                          value={email}
                          readOnly
                          className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500"
                        />

                        <p className="mt-2 text-xs text-gray-400">
                          Email cannot be changed from this page.
                        </p>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-bold text-gray-700">
                          Account Role
                        </label>

                        <input
                          type="text"
                          value={user.role || "buyer"}
                          readOnly
                          className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm capitalize text-gray-500"
                        />
                      </div>

                      <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-6">

                        <button
                          type="submit"
                          disabled={saving || !name.trim()}
                          className="rounded-xl bg-orange-500 px-7 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {saving ? "Updating..." : "Update Profile"}
                        </button>

                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          disabled={saving}
                          className="rounded-xl border border-gray-200 px-7 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
                        >
                          Cancel
                        </button>

                      </div>
                    </form>
                  ) : (

                    /* PROFILE DETAILS CARDS */
                    <div className="grid gap-4 sm:grid-cols-2">

                      <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5 transition hover:border-orange-200 hover:bg-orange-50/40">
                        <div className="mb-3 flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-lg text-orange-600">
                            ♙
                          </span>

                          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                            Full Name
                          </p>
                        </div>

                        <p className="break-words font-bold text-gray-900">
                          {user.name || "Not available"}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5 transition hover:border-orange-200 hover:bg-orange-50/40">
                        <div className="mb-3 flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-lg text-orange-600">
                            ✉
                          </span>

                          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                            Email Address
                          </p>
                        </div>

                        <p className="break-all font-bold text-gray-900">
                          {user.email || "Not available"}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5 transition hover:border-orange-200 hover:bg-orange-50/40">
                        <div className="mb-3 flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-lg text-orange-600">
                            ◈
                          </span>

                          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                            Account Role
                          </p>
                        </div>

                        <p className="font-bold capitalize text-orange-600">
                          {user.role || "Buyer"}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5 transition hover:border-orange-200 hover:bg-orange-50/40">
                        <div className="mb-3 flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-lg text-orange-600">
                            ✓
                          </span>

                          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                            Email Verification
                          </p>
                        </div>

                        <p
                          className={`font-bold ${
                            user.emailVerified
                              ? "text-green-600"
                              : "text-gray-600"
                          }`}
                        >
                          {user.emailVerified ? "Verified" : "Not verified"}
                        </p>
                      </div>

                    </div>
                  )}

                </div>

                {/* CARD FOOTER */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 bg-gray-50 px-6 py-6 sm:px-10">

                  <div>
                    <h4 className="font-bold text-gray-900">
                      Account Settings
                    </h4>

                    <p className="mt-1 text-xs text-gray-500">
                      Sign out from your PixelMart account.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl border border-red-200 bg-white px-6 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
                  >
                    ↪ Logout
                  </button>

                </div>

              </section>
            </div>

          ) : null}

        </section>
      </div>
    </main>
  );
}
