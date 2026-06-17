import { getPosts } from "@/lib/posts";
import FoodBoard from "@/components/FoodBoard";

// Always fetch fresh posts on each visit instead of serving a cached page.
// (Without this, Next.js might show a stale snapshot of the list.)
export const dynamic = "force-dynamic";

// The homepage. Still a Server Component (no "use client"). It's now `async`
// because reading from the database takes a moment, so we await the posts.
export default async function Home() {
  const posts = await getPosts();

  return (
    <div className="relative min-h-full">
      {/* Aurora backdrop: a white base with three soft, blurred color blobs.
          It's fixed (stays put while scrolling), aria-hidden (decorative, so
          screen readers skip it), and behind everything via -z-10. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-white dark:bg-zinc-950"
      >
        <div className="absolute -left-24 -top-32 h-[28rem] w-[28rem] rounded-full bg-blue-400/30 blur-3xl dark:bg-blue-600/20" />
        <div className="absolute -right-32 top-10 h-[26rem] w-[26rem] rounded-full bg-indigo-400/30 blur-3xl dark:bg-indigo-600/20" />
        <div className="absolute -bottom-40 left-1/4 h-[30rem] w-[30rem] rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-600/20" />
      </div>

      <main className="mx-auto w-full max-w-2xl px-6 py-12">
        <header className="mb-8">
          <h1 className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-3xl font-bold tracking-tight text-transparent dark:from-blue-400 dark:to-indigo-400">
            🍲 SJNY Free Bites
          </h1>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
            Free food happening right now at St. Joseph&apos;s University.
          </p>
        </header>

        <FoodBoard initialPosts={posts} />
      </main>
    </div>
  );
}
