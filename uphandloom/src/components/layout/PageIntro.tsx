import Link from "next/link";

// Temporary placeholder body for routes whose full pages are built in later phases.
export default function PageIntro({ title }: { title: string }) {
  return (
    <main className="u-gutter min-h-[70svh] pb-32 pt-44">
      <p className="eyebrow">UP Handloom</p>
      <h1 className="mb-8 font-serif text-5xl text-ivory md:text-7xl">{title}</h1>
      <p className="mb-10 max-w-xl font-light text-warm-grey">This page is being prepared.</p>
      <Link href="/" className="text-xs font-light uppercase tracking-[0.2em] text-bronze hover:text-ivory">
        Back to home
      </Link>
    </main>
  );
}
