  "use client";

  import { useEffect, useState } from "react";
  import Link from "next/link";
  import { useParams, usePathname } from "next/navigation";
  import { api } from "@/lib/api";
  import { authClient } from "@/lib/auth-client";

  const navigation = {
    admin: [
      { name: "Overview", icon: "◈", path: "" },
      { name: "Users", icon: "♙", path: "/users" },
      { name: "Sellers", icon: "♧", path: "/sellers" },
      { name: "Products", icon: "▦", path: "/products" },
      { name: "Orders", icon: "▤", path: "/orders" },
      { name: "Payments", icon: "◇", path: "/payments" },
      { name: "Reviews", icon: "☆", path: "/reviews" },
    ],

    seller: [
      { name: "Overview", icon: "◈", path: "" },
      { name: "Products", icon: "▦", path: "/products" },
      { name: "Sales", icon: "↗", path: "/sales" },
      { name: "Earnings", icon: "৳", path: "/earnings" },
      { name: "Reviews", icon: "☆", path: "/reviews" },
      { name: "Profile", icon: "♙", path: "/profile" },
    ],

    buyer: [
      { name: "Overview", icon: "◈", path: "" },
      { name: "Purchases", icon: "▤", path: "/purchases" },
      { name: "Reviews", icon: "☆", path: "/reviews" },
      { name: "Profile", icon: "♙", path: "/profile" },
    ],
  };

  const adminQuickLinks = [
    {
      title: "Manage Users",
      description: "View and manage marketplace accounts.",
      icon: "♙",
      href: "/dashboard/admin/users",
    },
    {
      title: "Manage Sellers",
      description: "Review and manage seller accounts.",
      icon: "♧",
      href: "/dashboard/admin/sellers",
    },
    {
      title: "Manage Products",
      description: "Review and manage digital products.",
      icon: "▦",
      href: "/dashboard/admin/products",
    },
    {
      title: "Manage Orders",
      description: "Monitor customer orders.",
      icon: "▤",
      href: "/dashboard/admin/orders",
    },
    {
      title: "Manage Payments",
      description: "Monitor marketplace payments.",
      icon: "◇",
      href: "/dashboard/admin/payments",
    },
    {
      title: "Manage Reviews",
      description: "Review marketplace feedback.",
      icon: "☆",
      href: "/dashboard/admin/reviews",
    },
  ];

  function formatLabel(value) {
    return value
      .replace(/([A-Z])/g, " $1")
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  function formatValue(key, value) {
    if (typeof value !== "number") {
      return String(value ?? "—");
    }

    if (
      key.toLowerCase().includes("revenue") ||
      key.toLowerCase().includes("spent") ||
      key.toLowerCase().includes("earning") ||
      key.toLowerCase().includes("sales")
    ) {
      return `৳${value.toLocaleString("en-BD")}`;
    }

    return value.toLocaleString("en-BD");
  }

  function getStatusStyle(status) {
    switch (status?.toLowerCase()) {
      case "completed":
      case "approved":
      case "paid":
        return "bg-green-100 text-green-700";

      case "cancelled":
      case "failed":
      case "rejected":
        return "bg-red-100 text-red-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  export default function Dashboard() {
    const params = useParams();
    const pathname = usePathname();

    const requestedRole = params.role;

    const [role, setRole] = useState("buyer");
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);

    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [ordersError, setOrdersError] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
      let active = true;

      async function loadDashboard() {
        setLoading(true);
        setError("");
        setStats(null);
        setOrdersError("");

        try {
          // STEP 1: Verify authenticated session
          const sessionResult = await authClient.getSession();

          if (!active) return;

          if (sessionResult?.error) {
            throw new Error(
              sessionResult.error.message ||
                "Unable to verify your login session."
            );
          }

          const currentUser = sessionResult?.data?.user;

          // STEP 2: Redirect only when no authenticated user exists
          if (!currentUser) {
            window.location.replace("/login");
            return;
          }

          if (!active) return;

          // STEP 3: Verify user role
          const actualRole = currentUser.role || "buyer";

          if (!navigation[actualRole]) {
            throw new Error("Invalid account role.");
          }

          setUser(currentUser);
          setRole(actualRole);

          // STEP 4: Prevent dashboard role mismatch
          if (requestedRole !== actualRole) {
            window.location.replace(`/dashboard/${actualRole}`);
            return;
          }

          // STEP 5: Load dashboard statistics
          const result = await api(`/api/dashboard/${actualRole}`);

          if (!active) return;

          setStats(result);

          // STEP 6: Load buyer purchase history
          if (actualRole === "buyer") {
            setOrdersLoading(true);

            try {
              const orderResult = await api("/api/orders/my");

              if (!active) return;

              setOrders(
                Array.isArray(orderResult?.orders)
                  ? orderResult.orders
                  : []
              );
            } catch (orderErr) {
              if (!active) return;

              setOrdersError(
                orderErr.message ||
                  "Unable to load purchase history."
              );
            } finally {
              if (active) {
                setOrdersLoading(false);
              }
            }
          }
        } catch (err) {
          if (!active) return;

          setError(
            err.message || "Unable to load dashboard."
          );
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadDashboard();

      return () => {
        active = false;
      };
    }, [requestedRole]);

    async function handleLogout() {
      try {
        await authClient.signOut();
        window.location.replace("/");
      } catch (err) {
        setError(err.message || "Logout failed.");
      }
    }

    const links = navigation[role] || navigation.buyer;

    const currentPage = pathname
      .split("/")
      .filter(Boolean)
      .pop();

    const totalSpent = orders.reduce(
      (total, order) =>
        total + Number(order.totalAmount || 0),
      0
    );

    const pendingOrders = orders.filter(
      (order) =>
        order.orderStatus?.toLowerCase() === "pending"
    ).length;

    const completedOrders = orders.filter(
      (order) =>
        order.orderStatus?.toLowerCase() === "completed"
    ).length;

    const quickLinks =
      role === "admin"
        ? adminQuickLinks
        : role === "seller"
          ? [
              {
                title: "Manage Products",
                description: "Manage your digital product collection.",
                icon: "▦",
                href: "/dashboard/seller/products",
              },
              {
                title: "View Sales",
                description: "Track your product sales.",
                icon: "↗",
                href: "/dashboard/seller/sales",
              },
              {
                title: "Profile",
                description: "Manage your seller profile.",
                icon: "♙",
                href: "/dashboard/seller/profile",
              },
            ]
          : [
              {
                title: "Explore Products",
                description: "Discover digital products and creative assets.",
                icon: "⌕",
                href: "/explore",
              },
              {
                title: "My Purchases",
                description: "Access your purchased digital products.",
                icon: "▤",
                href: "/dashboard/buyer/purchases",
              },
              {
                title: "My Profile",
                description: "Manage your account information.",
                icon: "♙",
                href: "/dashboard/buyer/profile",
              },
            ];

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
                {role} workspace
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
              {links.map((item) => {
                const href = `/dashboard/${role}${item.path}`;

                const active =
                  item.path === ""
                    ? currentPage === role
                    : pathname === href;

                return (
                  <Link
                    key={item.name}
                    href={href}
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

            {/* PAGE HEADER */}
            <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                  {role === "admin"
                    ? "Administration Panel"
                    : "Workspace Overview"}
                </span>

                <h1 className="mt-2 text-3xl font-extrabold capitalize tracking-tight text-gray-900 sm:text-4xl">
                  {role} Dashboard
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                  Welcome back, {user?.name || "User"}. Here's your marketplace overview.
                </p>
              </div>
            </div>

            {/* ERROR STATE */}
            {error && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-5">
                <p className="font-bold text-red-700">
                  Unable to load dashboard
                </p>

                <p className="mt-1 text-sm text-red-600">
                  {error}
                </p>

                <button
                  onClick={() => window.location.reload()}
                  className="mt-3 text-sm font-bold text-red-700 underline"
                >
                  Try again
                </button>
              </div>
            )}

            {/* LOADING STATE */}
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div
                    key={item}
                    className="h-32 animate-pulse rounded-2xl border border-gray-100 bg-white"
                  />
                ))}
              </div>
            ) : stats?.stats ? (

              /* DYNAMIC STATISTICS */
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Object.entries(stats.stats).map(
                  ([key, value], index) => (
                    <article
                      key={key}
                      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-500">
                          {formatLabel(key)}
                        </span>

                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-lg text-orange-600">
                          {["◈", "↗", "▦", "৳", "☆", "▤", "♙"][index % 7]}
                        </span>
                      </div>

                      <strong className="mt-5 block break-words text-3xl font-extrabold text-gray-900">
                        {formatValue(key, value)}
                      </strong>
                    </article>
                  )
                )}
              </div>
            ) : !error ? (
              <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
                <div className="text-4xl text-orange-500">◈</div>

                <h2 className="mt-4 text-xl font-bold text-gray-900">
                  No dashboard statistics available
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Your account activity will appear here when available.
                </p>
              </div>
            ) : null}

            {/* BUYER PURCHASE SUMMARY */}
            {!loading && role === "buyer" && (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-semibold text-gray-500">
                    Total Orders
                  </p>

                  <strong className="mt-4 block text-3xl font-extrabold text-gray-900">
                    {orders.length}
                  </strong>
                </article>

                <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-semibold text-gray-500">
                    Pending Orders
                  </p>

                  <strong className="mt-4 block text-3xl font-extrabold text-yellow-600">
                    {pendingOrders}
                  </strong>
                </article>

                <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-semibold text-gray-500">
                    Total Purchase
                  </p>

                  <strong className="mt-4 block text-3xl font-extrabold text-orange-600">
                    ৳{totalSpent.toLocaleString("en-BD")}
                  </strong>
                </article>
              </div>
            )}

            {/* BUYER PURCHASE HISTORY */}
            {!loading && role === "buyer" && (
              <section className="mt-10 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                <div className="flex flex-wrap items-center justify-between gap-5 border-b border-gray-100 p-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                      Your Activity
                    </span>

                    <h2 className="mt-2 text-xl font-extrabold text-gray-900">
                      Purchase History
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      View your orders, products and payment status.
                    </p>
                  </div>

                  <Link
                    href="/explore"
                    className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                  >
                    Explore Products
                  </Link>
                </div>

                {ordersLoading ? (
                  <div className="space-y-4 p-6">
                    {[1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="h-28 animate-pulse rounded-xl bg-gray-100"
                      />
                    ))}
                  </div>
                ) : ordersError ? (
                  <div className="p-8 text-center">
                    <p className="font-bold text-red-600">
                      Unable to load purchase history
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      {ordersError}
                    </p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="text-5xl text-gray-300">▤</div>

                    <h3 className="mt-4 text-lg font-bold text-gray-900">
                      No Purchase History
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      You haven't placed any orders yet.
                    </p>

                    <Link
                      href="/explore"
                      className="mt-5 inline-block rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {orders.map((order, index) => (
                      <article
                        key={order._id || order.orderId || index}
                        className="p-6 transition hover:bg-gray-50"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="font-bold text-gray-900">
                              Order #
                              {String(
                                order._id || order.orderId || ""
                              ).slice(-8)}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {order.createdAt
                                ? new Date(order.createdAt).toLocaleString("en-BD")
                                : "Date unavailable"}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-xl font-extrabold text-gray-900">
                              ৳{Number(order.totalAmount || 0).toLocaleString("en-BD")}
                            </p>

                            <span
                              className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusStyle(
                                order.orderStatus
                              )}`}
                            >
                              {order.orderStatus || "Pending"}
                            </span>
                          </div>
                        </div>

                        <div className="mt-5 rounded-xl bg-gray-50 p-4">
                          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
                            Ordered Products
                          </p>

                          {order.items?.map((item, itemIndex) => (
                            <div
                              key={item.productId || itemIndex}
                              className="flex flex-wrap justify-between gap-3 border-b border-gray-200 py-3 last:border-0"
                            >
                              <span className="text-sm font-medium text-gray-700">
                                {item.name}
                              </span>

                              <span className="text-sm font-bold text-gray-900">
                                ৳{Number(item.unitPrice || 0).toLocaleString("en-BD")}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">
                              Payment Status:
                            </span>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusStyle(
                                order.paymentStatus
                              )}`}
                            >
                              {order.paymentStatus || "Pending"}
                            </span>
                          </div>

                          <span className="text-xs font-semibold text-gray-500">
                            Currency: {order.currency || "BDT"}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {!ordersLoading && !ordersError && orders.length > 0 && (
                  <div className="border-t border-gray-100 bg-gray-50 px-6 py-4">
                    <div className="flex flex-wrap justify-between gap-3 text-sm">
                      <span className="font-semibold text-gray-600">
                        {orders.length} order(s)
                      </span>

                      <span className="font-bold text-gray-900">
                        Completed Orders: {completedOrders}
                      </span>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* QUICK ACCESS */}
            <div className="mt-12">
              <h2 className="mb-5 text-xl font-extrabold text-gray-900">
                {role === "admin" ? "Administration" : "Quick Access"}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {quickLinks.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-lg"
                  >
                    <span className="text-2xl text-orange-600">
                      {item.icon}
                    </span>

                    <h3 className="mt-4 font-bold text-gray-900">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      {item.description}
                    </p>

                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-orange-600">
                      Open →
                    </span>
                  </Link>
                ))}
              </div>
            </div>

          </section>
        </div>
      </main>
    );
  }