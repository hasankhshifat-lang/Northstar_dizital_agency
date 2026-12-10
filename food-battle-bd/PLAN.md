# Food Battle BD: product plan

A directory website for Bangladesh where the **same fast food item from different delivery restaurants
competes head to head**. The public votes and reviews, but **only with a real photo of the food they ate**.
The most-voted item in each category ranks first, so customers can see which item is best and from which
restaurant.

Status: 4 clickable UI concepts built (this folder). Next: the owner picks one, then we build it for real.

---

## 1. Who it is for

| User | What they want | What we give them |
|---|---|---|
| Hungry customer (18–35, Dhaka first) | "Which burger should I order tonight?" | Rankings per category and area, real photos, honest reviews |
| Voter / food fan | Show off what they ate, have a say | Photo voting, badges, points, shareable battles |
| Restaurant owner | Visibility, proof that their item is the best | Claimed page, replies to reviews, rank alerts, paid (labelled) promotion |

## 2. Core features (all 4 concepts have them)

1. **Categories**: Burger, Pizza, Fried Chicken, Fries, Shawarma & Wraps, Momo, Pasta (easy to add more:
   Biryani, Chowmein, Kebab, Sub, Dessert).
2. **Head-to-head battles**: the top two items in each category face off every week; anyone can vote for
   the one they ate. Rounds reset every Sunday; the all-time ranking keeps counting.
3. **Rankings (leaderboards)**: per category, filter by city, area, price and sort (most votes, top
   rated, trending, cheapest). **Rank = number of photo-verified votes**; average rating breaks ties.
4. **Vote with a photo** (the key rule), in four steps:
   1. Sign in with a Bangladeshi mobile number (SMS one-time code).
   2. Take or upload a photo of the item. Automatic checks: real image file, size, resolution ≥ 480 px,
      not used before (hash), camera data (EXIF), taken in the last 14 days, not a screenshot.
      A failed check blocks the vote; a warning sends it to a moderator.
   3. Star rating, optional tags (Juicy, Spicy, Value…), how it was bought (delivery / takeaway / dine-in),
      optional short review (no links or phone numbers).
   4. Done: new vote count and rank, share button.
   One vote per person per item.
5. **Item page**: rank, votes, rating and its distribution, price, tags, voter photo gallery, reviews
   (helpful / report), rivals in the same category.
6. **Restaurant directory and profiles**: area, delivery time, opening hours, all their items with
   ranks, "verified owner" badge, **claim this restaurant** flow.
7. **Add restaurant / item**: the public suggests and moderators approve.
8. **My votes / profile**: votes, photos (live / in moderation), badges and points.
9. **Report**: any photo or review can be reported (not a real photo, wrong item, paid review, offensive).
10. **Bangla + English**: language switch; prices in ৳; Bangla digits in Bangla mode.

## 3. The four concepts

| | A · Bite Battle | B · Food Arena | C · The Ruchi Index | D · KhaiKhai |
|---|---|---|---|---|
| Feel | Loud, playful, neo-brutalist blocks | Dark esports scoreboard, live ticker | Food magazine, monthly "Best of" guides | Mobile app, Bangla-first, social feed |
| Home hero | Giant VS battle | Live "title fight" arena + leaderboard | Lead story: "The best burgers, ranked by you" | "This or that" battle of the day + photo feed |
| Best at | Virality, Gen Z, sharing | Competition, data, rank-watching | Trust, SEO, press, brand partnerships | Daily use on phones, local areas |
| Extra | Podiums, steps explainer | Sparklines, photo wall, podium | Verdict pages, A–Z directory, method page | Area map, area-first filtering, levels |
| Fonts | Bricolage Grotesque | Space Grotesk + JetBrains Mono | Fraunces + Work Sans | Plus Jakarta Sans + Hind Siliguri |

The concepts can be mixed: for example D's mobile app layout with C's guide pages for SEO.

## 4. Fair ranking and anti-fraud (most important for trust)

- Phone OTP accounts; one vote per item per person; rate limits per device, number and IP.
- Photo checks on the server: perceptual hash (catches the same photo resized or cropped), reverse
  image search against the restaurant's own marketing photos and the internet, EXIF and date checks,
  screenshot detection, and an AI image check that the photo shows the right food category.
- Moderation queue for warnings and reports; trusted reviewers get faster approval.
- Spike detection: many new accounts voting for one restaurant in a short time are held for review.
- Optional "proof of order": a photo of the delivery bag or receipt earns a "verified order" badge
  (stronger weight later).
- **Restaurants can never pay for rank.** Sponsored placements are always labelled and kept outside
  the rankings.
- Later option: weighted score (votes × trust × recency) to stop big chains winning only by size.
  Show the formula publicly on the Method page.

## 5. Recommended tech stack

| Part | Choice | Why |
|---|---|---|
| Web app | Next.js (React) + Tailwind + shadcn/ui | SEO pages (server-rendered rankings), fast, big talent pool in BD |
| Database | PostgreSQL (Supabase or Neon) | Relational data, counts, full-text search |
| Auth | Phone OTP via a local SMS gateway (e.g. SSL Wireless, Alpha SMS) or Firebase Auth | BD numbers, cheap SMS |
| Photo storage | Cloudflare R2 + Cloudflare Images (resize, WebP/AVIF) | Cheap egress, fast in BD |
| Photo checks | Server worker: pHash, EXIF, Google Vision / Gemini for food detection and reverse search | Fraud control |
| Hosting | Vercel or Cloudflare Pages/Workers | Simple deploys, edge caching |
| Analytics | Plausible or GA4 + Search Console | Traffic and SEO |
| Mobile later | PWA first (install from browser, camera access), native app later if needed | One codebase |

### Data model (first version)

- `users` (id, phone, name, trust_level, created_at)
- `restaurants` (id, name, slug, city, area, lat/lng, delivery_time, hours, verified_owner_id)
- `categories` (id, name_en, name_bn, slug)
- `items` (id, restaurant_id, category_id, name, price, status)
- `votes` (id, user_id, item_id, photo_id, rating, review_text, tags[], via, status, created_at; unique
  user_id + item_id)
- `photos` (id, user_id, url, sha256, phash, exif_taken_at, checks_json, moderation_status)
- `battles` (id, category_id, item_a_id, item_b_id, week, starts_at, ends_at)
- `reports` (id, target_type, target_id, reason, user_id, status)
- `claims` (id, restaurant_id, user_id, documents, status)

## 6. SEO and growth

- Programmatic pages: "Best burger in Dhanmondi", "Best pizza in Chattogram", one per category × area,
  in both Bangla and English (`/bn/...`), with schema.org `ItemList` + `AggregateRating`.
- Monthly "Best of" guides (concept C style) for press and social sharing.
- Share cards (auto-generated image of a battle) for Facebook, Instagram and WhatsApp, where Bangladeshi
  foodies already talk (food groups on Facebook).
- Weekly battle results posted on the Facebook Page; restaurants share their own wins (free reach).
- Launch in Dhaka with 7 categories and about 100 restaurants seeded by the team, then Chattogram and Sylhet.

## 7. Money (later, never affects rank)

1. Restaurant Pro plan: claimed page, reply to reviews, rank alerts, competitor insights.
2. Labelled sponsored slots ("Sponsored" card outside the ranking lists).
3. "Winner" badges and certificates restaurants can print or use in ads (licence fee).
4. Affiliate or deep links to delivery apps, if partnerships allow.

## 8. Build phases

| Phase | Scope | Rough time |
|---|---|---|
| 0 | Pick the concept, brand name, domain, logo | 1 week |
| 1 · MVP | Auth (OTP), categories, items, restaurants, photo vote with checks, rankings, item and restaurant pages, admin moderation, Bangla/English | 5–6 weeks |
| 2 | Weekly battles, share cards, reports, owner claims, area SEO pages | 3–4 weeks |
| 3 | Badges/points, Pro plan for restaurants, PWA install, push notifications | 4 weeks |
| 4 | Proof-of-order, trust-weighted score, Chattogram + Sylhet rollout | ongoing |

## 9. Open decisions for the owner

1. Which concept (or which mix)?
2. Final brand name and domain (working names: Bite Battle, Food Arena, Ruchi Index, KhaiKhai).
3. Bangla-first or English-first default?
4. Pure vote count, or a weighted score later?
5. Should votes reset per week (battles) only, or also per month for the guides?
6. Launch area: all of Dhaka, or a few areas first (Dhanmondi, Gulshan, Banani, Mirpur)?

## 10. What the prototypes are (and are not)

- Static HTML/CSS/JS, no build step. Open `index.html` in this folder.
- **Sample data only**: restaurants and reviewers are fictional; vote counts are invented. Food photos are
  free Unsplash photos standing in for voter photos.
- Voting works in the browser (saved in localStorage): sign in with any BD mobile number and the demo code
  `123456`, upload a real photo, and watch the vote count and rank change. "Reset demo" clears it.
- The photo checks run in the browser as a demo; the real product repeats them on the server.

## Update 10 Dec 2026: owner's rules for KhaiKhai Dhaka (chosen design)

- **Ranking starts from Google.** Each item starts with its branch's Google rating and review count. KhaiKhai votes are counted separately and added on top: combined average = (Google reviews × Google rating + votes × vote rating) ÷ all reviews. **Rating decides the rank, not review count** (more reviews doesn't mean more positive ones): items with at least 50 reviews are ranked by that average; items with fewer come after them. Review count only breaks ties. A branch's non-signature dishes sit 0.2 lower. Battles show each side's rating and review count, never percentages.
- **Google numbers, updated daily by KhaiKhai (owner, 10 Dec 2026).** Owners don't connect Google or add anything. Once a day `scripts/update_google_counts.py` reads each branch's public Google rating and review count from its Wanderlog place page (which mirrors the Google listing; ids in `khaikhai-dhaka/wanderlog-ids.json`), rewrites the numbers in `data-dhaka.js`, sets the "last update" date and logs changes in `google-counts-log.md`. Numbers only: Google reviewers' comments, names and pictures are never read or shown. No Places API and no scraping of Google Maps. Freshness depends on how often that public source refreshes.
- **Near me (owner, 10 Dec 2026).** `#/near` (sidebar and mobile tab bar). "Use my location" (browser geolocation, used only on the phone to work out distance; never saved or sent) or pick an area. Shows every branch within 1/3/5/10/20 km, nearest first (or best ranked / lowest price), with its Google rating and review count, a Directions link and every item with photo, rank in its category, Google rating, KhaiKhai votes and price. Filter by food. "Best near you" rail = top-scoring items in range. Branch map pins come from the same public place pages and are refreshed by the daily script (GEO block). Prices: only confirmed prices are shown in ৳ with their source (6 items so far); the rest show the ৳/৳৳/৳৳৳ range until the owner adds the menu price when listing. Live site: the same query server-side with a geo index (PostGIS `ST_DWithin`), prices from owner menus.
- **Names and profile pictures** appear only for people who vote on KhaiKhai.
- **Votes = text reviews, no photo.** Star rating (1–5) plus a written review (15–600 characters), optional tags. The voter's name and profile picture show with the vote.
- **Limits.** Max 5 votes per user per Dhaka calendar day, each for a different item; one item once per 24 hours per user; a review can be edited for 30 minutes after posting. Enforce on the server (unique index on user_id + item_id + time bucket, daily counter), not only in the browser.
- **Restaurant subscriptions.** Owners list restaurants and items on a monthly plan (suggested: Starter ৳1,500, Growth ৳3,500, Chain ৳9,000), paid by bKash, Nagad or card (e.g. SSLCommerz). Subscriptions and ads never change a rank; sponsored cards are labelled "Sponsored".
- **Ads.** 728×90 leaderboard, 300×600 sticky sidebar and 300×250 in-feed on desktop; 320×50 anchor above the bottom nav on mobile.
- **Language.** Bangla sentences, technical words stay in English (Vote, Review, Ranking, Battle, Google, Restaurant, Item, Area, category names).
- **Prices:** every listed item carries a real menu price with its source link (restaurant website, or its public foodpanda / Pathao listing), checked Dec 2026. Restaurants whose prices couldn't be confirmed were taken off until their owners list them.
