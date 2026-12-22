# KidQuest Learning

A complete static website for **KidQuest Learning**, a quest-style kids learning
platform for ages 4–12 in Bangladesh (prices in ৳). Site #98 in the professional
websites pipeline. Original fictional brand; all photography is free-license
Pexels imagery (see `images/SOURCES.md`).

## Pages

| Page | What it does |
|---|---|
| `index.html` | Hero, stats, 8 subject worlds, how-it-works quest path, featured courses, parent testimonials, pricing + FAQ teasers, CTA |
| `courses.html` | 12 courses (Math, English, Bangla, Science, Coding, Art, Geography, Music) across age bands 4–6 / 7–9 / 10–12, with search, subject chips, age filter, sort (popular / rating / price), favourites, curriculum modal, enrol |
| `quest.html` | Playable quest map: 10 winding nodes, mini-quizzes from a 25-question bank (Math, English, Bangla, Science, Geography, Coding), stars/XP, node unlocking, daily challenge, badge wall, day streak |
| `parents.html` | Parent dashboard: child profiles (add/remove), subject progress bars, weekly activity chart, screen-time/goal settings, printable progress summary, safety & privacy |
| `pricing.html` | 3 plans (Explorer ৳499, Champion ৳999, Legend ৳1,499/month) with monthly/yearly toggle, comparison table, checkout with validation, promo code `QUEST20` (20% off), bKash/Nagad TrxID or card-name confirmation (no card numbers collected), order confirmation with order ID |
| `teachers.html` | 6 teacher profiles with subjects/ratings, free-trial booking with day + time-slot picker and confirmation |
| `about.html` / `contact.html` / `faq.html` | Story & values; validated contact form with saved messages; searchable FAQ accordion |
| `signup.html` / `login.html` / `forgot.html` | Local parent account system (child name/age, security question). Passwords are stored only as salted hashes in the browser — never plain text, never sent anywhere. Forgot-password uses a reset code shown on screen + the security answer |
| `dashboard.html` | Logged-in hub: stars/XP/streak, enrolled courses with lesson progress, badges, trial bookings (cancellable), orders/payments, child profiles, settings (name, theme). Prompts to log in when signed out |

Shared `style.css` (playful rounded cards, coral/teal/sunny-yellow/violet
palette, dark/light theme persisted in `localStorage`, fully responsive) and
shared `app.js` (data, auth, quest engine, checkout, dashboards).

All state — account, session, favourites, enrolments, course progress, quest
progress, badges, children, settings, orders, bookings, contact messages,
theme — persists across reloads via `localStorage` (keys prefixed `kq_`).

## Run locally

No build step. Either open `index.html` directly in a browser, or serve the
folder:

```bash
cd kidquest
python3 -m http.server 8000
# then visit http://localhost:8000
```

It is GitHub Pages compatible as-is (static HTML/CSS/JS, images in `images/`).

## Try the flows

1. **Account:** Sign up → you land on the dashboard; the header shows your name.
2. **Quest:** Play node 1, score 2/3, watch node 2 unlock and stars/XP grow.
3. **Courses:** Filter by Coding, favourite a course, open its curriculum, enrol.
4. **Checkout:** Pricing → yearly toggle → choose Champion → promo `QUEST20` →
   pay by bKash with a TrxID → order confirmation; the order appears in the dashboard.
5. **Trial:** Teachers → book a free trial → it appears in the dashboard.
