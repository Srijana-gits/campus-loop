"use client";

// This is a CLIENT component (note the "use client" line above).
// It needs to be one because it uses useState and an onSubmit handler —
// interactivity that only runs in the browser.
//
// It owns the list of posts in memory. The homepage (a Server Component) passes
// in the starting posts; from there, this component adds new ones as you submit
// the form. NOTE: because the posts live in browser memory, they reset when you
// refresh the page. Making them stick around is Phase 2 (a real database).

import { useState } from "react";
import { addPost, type FoodPost } from "@/lib/posts";

// Turns a timestamp into a friendly "12 min ago" / "2 hr ago" label.
function timeAgo(postedAt: Date): string {
  const minutes = Math.floor((Date.now() - postedAt.getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} hr ago`;
}

// One food post, shown as a card.
function PostCard({ post }: { post: FoodPost }) {
  return (
    <li className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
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
    </li>
  );
}

export default function FoodBoard({ initialPosts }: { initialPosts: FoodPost[] }) {
  // The live list of posts. Starts with whatever the page handed us.
  const [posts, setPosts] = useState<FoodPost[]>(initialPosts);

  // The current values typed into the form.
  const [foodName, setFoodName] = useState("");
  const [location, setLocation] = useState("");
  const [servings, setServings] = useState("");

  // True while we're waiting for the database to save a new post.
  const [saving, setSaving] = useState(false);

  // Runs when the form is submitted. It's async because saving to the database
  // takes a moment, and we want to wait for the result.
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser's default "reload the page" behavior
    setSaving(true);

    // Save to the database. addPost returns the saved post (with its real id +
    // timestamp), or null if something went wrong.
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

    setPosts([created, ...posts]); // put the new post at the TOP of the list
    setFoodName(""); // clear the form
    setLocation("");
    setServings("");
  }

  // Disable the submit button until the required fields are filled in.
  const canSubmit = foodName.trim() !== "" && location.trim() !== "";

  return (
    <div className="flex flex-col gap-8">
      {/* ---- The posting form ---- */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      >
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
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Where is it?
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Tucker Hall, Room 204"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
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
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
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

      {/* ---- The live list ---- */}
      {posts.length === 0 ? (
        <p className="text-zinc-500 dark:text-zinc-400">
          No food posted right now. Be the first to share!
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </ul>
      )}
    </div>
  );
}
