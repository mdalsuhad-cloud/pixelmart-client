
"use client";

import { createAuthClient } from "better-auth/react";

const AUTH_URL =
  process.env.NEXT_PUBLIC_AUTH_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: AUTH_URL,
  basePath: "/api/auth",

  fetchOptions: {
    credentials: "include",
  },
});
