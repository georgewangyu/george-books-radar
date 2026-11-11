import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/app/brand-mark";
import { generalReadingQueue, sciFiReadingQueue } from "@/lib/reading-queue";
import { ExploreTabs } from "./explore-tabs";

export const metadata: Metadata = {
  title: "Explore Books | Books Radar",
  description:
    "Explore Books Radar reading candidates across general reading and sci-fi worldview tabs.",
  alternates: {
    canonical: "/queue",
  },
};

export default function QueuePage() {
  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/">
          <BrandMark />
          <span>Books Radar</span>
        </Link>
        <nav className="nav-pills" aria-label="Page navigation">
          <Link href="/catalog#catalog">Catalog</Link>
          <Link className="active" href="/queue">
            Explore
          </Link>
          <Link href="/catalog#today">Today</Link>
          <Link href="/catalog#request">Request</Link>
        </nav>
        <Link className="primary nav-submit" href="/catalog#request">
          Request a recommendation
        </Link>
      </header>

      <section className="reading-queue reading-queue-page" aria-labelledby="queue-title">
        <div className="queue-heading">
          <div>
            <p className="section-kicker">Explore</p>
            <h1 id="queue-title">Books to think with next</h1>
          </div>
          <p>
            Browse the next reading candidates by intent: general books for
            physical systems, learning, institutions, and builder models, or
            sci-fi for worldview and future-model building.
          </p>
        </div>
        <ExploreTabs generalBooks={generalReadingQueue} sciFiBooks={sciFiReadingQueue} />
      </section>
    </main>
  );
}
