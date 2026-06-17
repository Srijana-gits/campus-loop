"use client";

// CLIENT component: it uses state, effects, and event handlers (browser-only).
//
// What it does now:
//  - Always shows the public list of food posts.
//  - If you're signed in with an SJU email, shows the "post food" form.
//  - If you're signed out, shows a "sign in with your SJU email" box instead.
//
// Sign-in uses a "magic link": you type your email, Supabase emails you a link,
// you click it, and you're signed in — no password.

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { addPost, markGone, EXPIRY_HOURS, type FoodPost } from "@/lib/posts";

// Only these email domains are allowed to post. We check this in the browser for
// a friendly message, but the REAL enforcement lives in the database (so it
// can't be bypassed). Keep this list in sync with the database rule.
const ALLOWED_DOMAINS = ["@sjny.edu", "@student.sjny.edu"];

function isSjuEmail(email: string): boolean {
  const lower = email.trim().toLowerCase();
  return ALLOWED_DOMAINS.some((domain) => lower.endsWith(domain));
}

// Turns a timestamp into a friendly "12 min ago" / "2 hr ago" label.
function timeAgo(postedAt: Date): string {
  const minutes = Math.floor((Date.now() - postedAt.getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} hr ago`;
}

// How long until this post expires (posted time + EXPIRY_HOURS).
function expiresIn(postedAt: Date): string {
  const msLeft = postedAt.getTime() + EXPIRY_HOURS * 60 * 60 * 1000 - Date.now();
  if (msLeft <= 0) return "expiring…";
  const totalMinutes = Math.floor(msLeft / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `expires in ${hours}h ${minutes}m` : `expires in ${minutes}m`;
}

// One food post, shown as a card.
// `signedIn` decides whether the "All gone" button shows; tapping it calls
// `onMarkGone`, which lives in the parent so it can update the list.
function PostCard({
  post,
  signedIn,
  onMarkGone,
}: {
  post: FoodPost;
  signedIn: boolean;
  onMarkGone: (id: string) => void;
}) {
  return (
    <li className="rounded-2xl border border-white/60 bg-white/70 p-5 shadow-lg shadow-blue-900/5 backdrop-blur-md transition hover:shadow-xl dark:border-white/10 dark:bg-zinc-900/60">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-lg font-semibold text-black dark:text-zinc-50">
          {post.foodName}
        </h2>
        <span className="shrink-0 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          {timeAgo(post.postedAt)}
        </span>
      </div>
      <p className="mt-2 text-zinc-600 dark:text-zinc-300">📍 {post.location}</p>
      <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400">
        🍽️ Feeds about {post.servings} {post.servings === 1 ? "person" : "people"}
      </p>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-zinc-400 dark:text-zinc-500">
          ⏳ {expiresIn(post.postedAt)}
        </span>
        {signedIn && (
          <button
            onClick={() => onMarkGone(post.id)}
            className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-600 transition hover:border-red-400 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-red-500 dark:hover:text-red-400"
          >
            All gone
          </button>
        )}
      </div>
    </li>
  );
}

// Shared styling for text inputs, so every field looks the same.
const inputClass =
  "rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50";

const cardClass =
  "rounded-2xl border border-white/60 bg-white/70 p-6 shadow-lg shadow-blue-900/5 backdrop-blur-md dark:border-white/10 dark:bg-zinc-900/60";

export default function FoodBoard({ initialPosts }: { initialPosts: FoodPost[] }) {
  // ---- Who's signed in? ----
  // `user` is null when signed out. `authReady` is false until we've checked.
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    // 1) Check if there's already a session (e.g. you signed in earlier).
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthReady(true);
    });

    // 2) Listen for sign-in / sign-out happening later (like clicking the magic
    //    link). This keeps the UI in sync automatically.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    // 3) Clean up the listener when this component goes away.
    return () => listener.subscription.unsubscribe();
  }, []);

  // ---- Sign-in box state ----
  const [email, setEmail] = useState("");
  const [linkSent, setLinkSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [authError, setAuthError] = useState("");

  async function handleSignIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError("");

    if (!isSjuEmail(email)) {
      setAuthError("Please use your @sjny.edu or @student.sjny.edu email.");
      return;
    }

    setSending(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        // After clicking the email link, send the user back to our app.
        emailRedirectTo: window.location.origin,
      },
    });
    setSending(false);

    if (error) {
      setAuthError(error.message);
      return;
    }
    setLinkSent(true);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  // ---- Posting state ----
  const [posts, setPosts] = useState<FoodPost[]>(initialPosts);
  const [foodName, setFoodName] = useState("");
  const [location, setLocation] = useState("");
  const [servings, setServings] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);

    const created = await addPost({
      foodName: foodName.trim(),
      location: location.trim(),
      servings: Number(servings) || 1,
    });

    setSaving(false);

    if (!created) {
      alert("Sorry, something went wrong saving your post. Please try again.");
      return;
    }

    setPosts([created, ...posts]);
    setFoodName("");
    setLocation("");
    setServings("");
  }

  const canSubmit = foodName.trim() !== "" && location.trim() !== "";

  // Mark a post as all gone: confirm, tell the database, then remove it from
  // the on-screen list so it disappears right away.
  async function handleMarkGone(id: string) {
    if (!window.confirm("Mark this food as all gone? It'll be removed for everyone.")) {
      return;
    }
    const ok = await markGone(id);
    if (!ok) {
      alert("Sorry, couldn't update that. Please try again.");
      return;
    }
    setPosts(posts.filter((p) => p.id !== id));
  }

  return (
    <div className="flex flex-col gap-8">
      {/* ---- Top area: sign-in box OR post form, depending on auth ---- */}
      {!authReady ? (
        <p className="text-zinc-500 dark:text-zinc-400">Loading…</p>
      ) : user ? (
        // Signed in: show who you are + the post form.
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-sm text-zinc-500 dark:text-zinc-400">
            <span>
              Signed in as <span className="font-medium">{user.email}</span>
            </span>
            <button
              onClick={handleSignOut}
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Sign out
            </button>
          </div>

          <form onSubmit={handleSubmit} className={cardClass}>
            <h2 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">
              Share free food 🍕
            </h2>
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                What&apos;s the food?
                <input
                  type="text"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  placeholder="e.g. Leftover pizza"
                  className={inputClass}
                />
              </label>

              <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Where is it?
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Tucker Hall, Room 204"
                  className={inputClass}
                />
              </label>

              <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                How many people does it feed?
                <input
                  type="number"
                  min={1}
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  placeholder="e.g. 10"
                  className={inputClass}
                />
              </label>

              <button
                type="submit"
                disabled={!canSubmit || saving}
                className="mt-2 rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving…" : "Post food"}
              </button>
            </div>
          </form>
        </div>
      ) : linkSent ? (
        // Signed out, link just sent: tell them to check their email.
        <div className={cardClass}>
          <h2 className="mb-2 text-lg font-semibold text-black dark:text-zinc-50">
            Check your email 📬
          </h2>
          <p className="text-zinc-600 dark:text-zinc-300">
            We sent a sign-in link to <span className="font-medium">{email}</span>.
            Click it to start posting food. (Check spam if you don&apos;t see it.)
          </p>
        </div>
      ) : (
        // Signed out: show the sign-in box.
        <form onSubmit={handleSignIn} className={cardClass}>
          <h2 className="mb-2 text-lg font-semibold text-black dark:text-zinc-50">
            Sign in to post food
          </h2>
          <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-300">
            Use your SJU email. We&apos;ll send you a one-click sign-in link.
          </p>
          <div className="flex flex-col gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@sjny.edu"
              className={inputClass}
            />
            {authError && (
              <p className="text-sm text-red-600 dark:text-red-400">{authError}</p>
            )}
            <button
              type="submit"
              disabled={sending}
              className="rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? "Sending…" : "Send sign-in link"}
            </button>
          </div>
        </form>
      )}

      {/* ---- The public list (always visible) ---- */}
      {posts.length === 0 ? (
        <p className="text-zinc-500 dark:text-zinc-400">
          No food posted right now. Be the first to share!
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              signedIn={user !== null}
              onMarkGone={handleMarkGone}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
