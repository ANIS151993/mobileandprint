# Mobile & Print — mobileandprint.com

The website for **Mobile & Print**, a one-stop shop in downtown Bakersfield for everyday tech, printing and office needs: cell phone repair, phone accessories, printing, copying and scanning, office supplies, and fresh coffee and beverages.

📍 1415 18th Street, Suite 120, Bakersfield, CA 93301 · 📞 (747) 206-3611
🕒 Mon–Thu 8 AM–5 PM · Fri 8 AM–6 PM · Sat 11 AM–6 PM · Sun Closed

Mobile & Print is operated by **T A Infrastructure Inc.**

## What's on the site

| Page | What it does |
|---|---|
| `/` | Home: services, repair finder, live price board, open/closed status, map |
| `/repairs/` | Find your phone (live model list) → pick the repair → book |
| `/book/` | Repair booking with day and time slots inside opening hours |
| `/print/` | Printing, copying, scanning, fax, lamination and binding, with live prices |
| `/office/` | Office supplies and phone accessories |
| `/cafe/` | Coffee and drinks menu, live prices |
| `/about/`, `/contact/` | About the shop; hours, directions and map |
| `/credits/` | Photo credits and licences |

Live data comes from the company database (the same one the shop's admin system uses), read in the browser through its public API:

- **Store details and hours**: `stores` where `company_code = 'ta'`, so the open/closed badge follows the hours set in the admin.
- **Phone models and repair types**: `devices` and `repair_services`.
- **Price board**: `public_service_menu('ta')`. Change a price in Inventory and the site shows it on the next visit.
- **Bookings**: `submit_appointment(..., p_company_code => 'ta')`. They land in the admin's Appointments for the Mobile & Print store.

The public API key in `.env.production` is the database's *anon* key. It is designed to be shipped to browsers; row-level security decides what it can read.

## Photos

All photos live in `public/images/photos/` (WebP, a full size and a `-sm` size) and are listed with their source and licence in `lib/photos.ts`. The repair photos were supplied by the shop; the rest are CC0 / public-domain (Wikimedia Commons) or free-licence (Unsplash, Pexels) photos.

## Develop

```bash
npm ci
npm run dev        # http://localhost:3100
npm run build      # static site in ./out
```

Stack: Next.js 14 (static export), React 18, Tailwind CSS, Framer Motion, Lucide icons, self-hosted Inter and Archivo fonts.

## Deploy (Cloudflare Pages, from GitHub Actions)

`mobileandprint.com` is served by the Cloudflare **Pages** project `mobileandprint`. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and uploads `./out` with `wrangler pages deploy`. A run can also be started by hand from the repository's **Actions** tab.

The workflow needs two repository secrets (Settings → Secrets and variables → Actions):

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | A Cloudflare API token with **Account › Cloudflare Pages › Edit**, and no client IP filter (GitHub's runners change address every run) |
| `CLOUDFLARE_ACCOUNT_ID` | The account ID from the Cloudflare dashboard |

`public/_headers` sets security and cache headers, and `public/_redirects` sets short-link redirects.

## Copyright

© 2026 **[Md Anisur Rahman Chowdhury](https://marcbd.com)**. All rights reserved.
Website designed and developed by [Md Anisur Rahman Chowdhury](https://marcbd.com) for Mobile & Print (T A Infrastructure Inc.).
Logos, photos and the Mobile & Print name belong to T A Infrastructure Inc.
