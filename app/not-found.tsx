import Link from "next/link";
import { Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[700px] px-4 py-16 text-center sm:px-6 sm:py-24">
      <p className="font-mono text-sm font-bold uppercase tracking-wider text-primary">
        404 Error
      </p>
      <h1 className="mt-3 font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
        Page Not Found
      </h1>
      <p className="mt-3 text-base text-muted">
        The page you are looking for may have moved or does not exist. Try searching for your tech issue below:
      </p>

      <form
        action="/search"
        method="GET"
        role="search"
        className="mx-auto mt-7 flex max-w-md flex-col gap-2.5 sm:flex-row"
      >
        <label htmlFor="notfound-search" className="sr-only">
          Search ByteFixer
        </label>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="notfound-search"
            name="q"
            type="search"
            placeholder="Search for a fix..."
            className="min-h-[44px] w-full rounded-[8px] border border-border bg-surface pl-10 pr-3 text-sm text-foreground"
          />
        </div>
        <button
          type="submit"
          className="min-h-[44px] rounded-[8px] bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          Search
        </button>
      </form>

      <div className="mt-6">
        <Link
          href="/"
          className="text-sm font-semibold text-primary hover:underline"
        >
          ← Back to Homepage
        </Link>
      </div>
    </div>
  );
}
