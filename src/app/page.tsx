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
    <div className="min-h-full bg-blue-50/40 dark:bg-black">
      <main className="mx-auto w-full max-w-2xl px-6 py-12">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-blue-700 dark:text-blue-400">
            🍲 Campus Loop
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
