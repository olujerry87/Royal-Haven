# Royal Haven — Free-Forever Email System Setup

Everything is built with **$0/month recurring cost** (no Kapish or Klaviyo subscription required).

---

## 1. Create Supabase Tables (1 minute)
1. Open your Supabase Dashboard → **SQL Editor**.
2. Paste and run [`docs/supabase-email-schema.sql`](./supabase-email-schema.sql).
   - Creates `email_subscribers` (stores marketing consent + welcome status) and `email_automations` (queues abandoned-cart, browse-abandonment, and restock emails).

---

## 2. Apply New Luxury Email UI & Google Review Button to WordPress (2 minutes)
1. Upload [`scripts/wordpress/royal-haven-email-templates.php`](../scripts/wordpress/royal-haven-email-templates.php) to your WordPress site at:
   `/wp-content/mu-plugins/royal-haven-email-templates.php` (or paste into the **Code Snippets** plugin).
2. This immediately upgrades all WooCommerce emails (`Order Processing`, `Order Completed`, etc.) with:
   - Branded colors (Obsidian, Royal Purple `#4B0082`, Gold `#D4AF37`, Cream `#FAF8F5`), centered logo, rounded cards, 5-star testimonial, and emojis in subjects & headings.
   - The **`⭐ Leave a Royal Haven Review`** button linking to `https://g.page/r/Cf9MSVgFjWJqECE/review` on post-purchase emails.
   - A free `/wp-json/royalhaven/v1/send-email` `wp_mail()` relay so Next.js can send Welcome, Abandoned Cart, Browse Abandonment, and Restock emails for **$0 forever** via `royalhaven@bezaleelgroup.ca`.

---

## 3. Configure Free Email Sending in Vercel (2 minutes)
Add **one** of these free-forever options to Vercel Environment Variables (and `.env.local`):

- **Option A — Existing WordPress `royalhaven@bezaleelgroup.ca` ($0 forever, unlimited):**
  1. In WordPress `wp-config.php`, add: `define('RH_EMAIL_SECRET', 'choose-a-strong-random-secret');`
  2. In Vercel, add `RH_EMAIL_SECRET` with the same value.
- **Option B — Brevo Free Forever (300 emails/day free):**
  - Add `BREVO_API_KEY` in Vercel.
- **Option C — Resend Free Tier (3,000 emails/month free):**
  - Add `RESEND_API_KEY` in Vercel.

---

## 4. Preview All 6 Templates Right Now
Once deployed (or locally via `npm run dev`), open:
- `/api/email/preview?type=post_purchase`
- `/api/email/preview?type=welcome`
- `/api/email/preview?type=abandoned_cart`
- `/api/email/preview?type=browse`
- `/api/email/preview?type=restock`
- `/api/email/preview?type=digest`

## 5. Routine Blog, Trends & Offer Emails (Monthly + On Request)
- **Where to Write Blog Posts:** Publish articles in **WordPress → Posts** (`https://royalhavencms.bezaleelgroup.ca/wp-admin/edit.php`) — they automatically appear on `/blog` and `/blog/[slug]` within 5 minutes.
- **Where to Manage & Draft Special Emails:** Open **`https://royalhaven.bezaleelgroup.ca/admin/emails`** and unlock it with your `RH_EMAIL_SECRET` (or `REVALIDATE_SECRET`). From there you can:
  - See consented subscriber count, next monthly auto-send date, queued automations, and sent campaign history.
  - Draft custom emails (subject with emojis, headline, featured blog post, offer title/details, promo code, link).
  - Preview live in Desktop or Mobile view, send a test email to yourself, and broadcast on request.
- **Automatic Monthly Dispatch:** On the **1st of every month at 15:00 UTC** (`0 15 1 * *`), `/api/cron/blog-digest` emails all consented, non-unsubscribed subscribers with the latest featured post, secondary trends/stories, and the active site offer. Deduplicated per month in Supabase (`email_campaigns`).
- **API Option (Optional):** `POST /api/email/send-digest` with header `x-rh-secret: <RH_EMAIL_SECRET>` and JSON body (include `"testEmail": "you@example.com"` first to preview in your inbox!).
