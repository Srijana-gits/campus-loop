<div align="center">

# SJNY Free Bites

### Free food on campus? Don't let it hit the trash.

A crowdsourced free-food board for **St. Joe's** — so leftover food finds a hungry student instead of the garbage.

<br>

<img src="docs/screenshot.png" alt="SJNY Free Bites — the live food board" width="720">

</div>

---

## Why it exists

Every week on campus there's free food- event catering, club pizza, extra bagels from a meeting. And every week, a lot of it gets thrown out. Not because nobody wanted it, but because **nobody knew it was there.** Meanwhile, students who'd happily grab a free meal walk right past it.

SJNY Free Bites closes that gap:

> Someone posts the food → hungry students see it instantly → it gets eaten, not tossed.

Less waste. Less money down the drain. More fed students.

## What it does

| Feature | What it means |
| --- | --- |
| **Live board** | See every bit of free food available on campus *right now*. |
| **Post in seconds** | Food, location (building + room), and how many people it feeds. |
| **SJU only** | Passwordless magic-link sign-in — only `@sjny.edu` / `@student.sjny.edu` can post. Enforced in the database, not just hidden in the UI. |
| **Auto-expires** | Posts vanish 4.5 hours after posting (food safety), with a live "expires in…" countdown. |
| **"All gone"** | One tap marks food as finished so nobody makes the trip for nothing. |

## Built with

**[Next.js 16](https://nextjs.org)** (App Router) · **React 19** · **TypeScript** · **[Tailwind CSS v4](https://tailwindcss.com)** · **[Supabase](https://supabase.com)** (Postgres + Auth)

## Under the hood

The design choices worth knowing:

- **Reading is public, posting is gated.** Anyone can browse free food; only signed-in SJU students can post. So the homepage stays a fast Server Component, and only the form needs auth.
- **Security lives in the database.** The "SJU emails only" and "must be signed in" rules are enforced with Supabase **Row Level Security** — they can't be bypassed by tampering with the browser.
- **One data layer.** Every database call lives in `src/lib/posts.ts`, so the rest of the app works with a clean `FoodPost` type and never touches SQL.

```
src/
├─ app/
│  ├─ page.tsx          # homepage (server component) — reads posts
│  └─ layout.tsx        # app shell + metadata
├─ components/
│  └─ FoodBoard.tsx     # client component — auth, post form, list, "all gone"
└─ lib/
   ├─ posts.ts          # data layer — read / add / mark-gone
   └─ supabase.ts       # database connection
```

<details>
<summary><b>Database schema</b> (<code>posts</code> table)</summary>

| column      | type          | notes                              |
| ----------- | ------------- | ---------------------------------- |
| `id`        | `uuid`        | primary key, auto-generated        |
| `food_name` | `text`        | what the food is                   |
| `location`  | `text`        | building + room                    |
| `servings`  | `int`         | roughly how many people it feeds   |
| `posted_at` | `timestamptz` | when it was posted (drives expiry) |
| `posted_by` | `uuid`        | the signed-in user who posted it   |
| `is_gone`   | `boolean`     | `true` once marked "all gone"      |

</details>

## Run it locally

**Prerequisites:** [Node.js](https://nodejs.org) and a free [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/Srijana-gits/campus-loop.git
cd campus-loop
npm install
```

Create a `.env.local` with your Supabase keys (dashboard → Settings → API):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Then start it up:

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** and you're in.

## Future possibilities
- Notifications when food is posted
- Photos & dietary tags (veg / halal / nut-free)

---

<div align="center">
<sub>Built to feed students and waste less food.</sub>
</div>
