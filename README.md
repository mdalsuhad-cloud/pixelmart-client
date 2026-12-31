# PixelMart Client

Next.js App Router frontend for PixelMart, a multi-vendor digital product marketplace.

## Features
- Responsive marketplace homepage, explore/search UI and product detail route.
- Better Auth email/password client integration and role-aware navigation.
- Buyer/seller/admin dashboard shell, seller application form.
- Loading, error and not-found pages.
- API helper with credentialed requests.

## Stack
Next.js 15, React 19, JavaScript, Tailwind CSS 4, Better Auth React, Framer Motion, Recharts, Lucide React, React Hot Toast.

## Setup
1. Install Node.js 20+.
2. `cp .env.example .env.local` and configure API URLs.
3. `npm install`
4. `npm run dev`

The backend must be running at `NEXT_PUBLIC_API_URL`. Set production variables in Vercel. Never put server secrets in `NEXT_PUBLIC_*` variables.

## Routes
`/`, `/explore`, `/products/[id]`, `/become-seller`, `/login`, `/register`, `/dashboard/[role]`.

## Live URL
Add the deployed Vercel URL after deployment.
