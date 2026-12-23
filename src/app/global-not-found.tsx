import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 - Page Not Found | The Wrong Guide",
  description: "The page you followed the guide to doesn't exist. Or it did, once.",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-bg-primary text-fg-primary">
        <main className="flex-1 flex items-center justify-center px-6 py-24">
          <div className="max-w-xl mx-auto text-center">
            <p className="mb-8 text-xl font-light tracking-[0.5em] uppercase text-fg-tertiary">
              THE WRONG GUIDE
            </p>
            <h1 className="font-display font-bold tracking-tight leading-[1.05] text-8xl md:text-9xl text-fg-primary mb-8">
              404
            </h1>
            <p className="text-fg-secondary text-base md:text-lg leading-relaxed mb-10">
              The page you followed the guide to doesn&apos;t exist. Or it did, once.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-base bg-accent-red text-fg-primary font-medium text-lg hover:bg-accent-red-hover transition-colors"
            >
              Return to the path
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
