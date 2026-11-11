"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Book } from "@/lib/books";
import { COLLECTION_STORAGE_KEY, collectionHash, readCollectionHash, readSavedCollections, sampleCollections, upsertCollection, type Collection, type SavedCollection } from "@/lib/collections";
import { BookJacket } from "./book-jacket";
import { CollectionEditor } from "./collection-editor";
import "./collections.css";

type View = { kind: "home" } | { kind: "collection"; collection: Collection; source: "sample" | "shared" | "saved"; id?: string } | { kind: "edit"; initial: Collection; id?: string };
const emptyCollection: Collection = { version: 1, title: "", byline: "", description: "", bookIds: [], theme: "paper" };

function Shelf({ collection, books, compact = false }: { collection: Collection; books: Book[]; compact?: boolean }) {
  return <div className={`br-shelf${compact ? " br-shelf-compact" : ""}`}>
    {collection.bookIds.slice(0, compact ? 5 : 12).map((id, index) => {
      const book = books.find((item) => item.id === id);
      if (!book) return null;
      return <div className="br-shelf-book" key={id} style={{ "--position": index } as React.CSSProperties}>
        {compact ? <BookJacket book={book} small /> : <Link href={`/books/${book.id}`} aria-label={`Read about ${book.title}`}><BookJacket book={book} /><span className="br-book-caption">{book.title}<small>{book.author}</small></span></Link>}
      </div>;
    })}
  </div>;
}

export function CollectionsApp({ books }: { books: Book[] }) {
  const [view, setView] = useState<View>({ kind: "home" });
  const [saved, setSaved] = useState<SavedCollection[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [link, setLink] = useState("");
  const main = useRef<HTMLElement>(null);
  const knownIds = books.map((book) => book.id);

  useEffect(() => {
    const ids = books.map((book) => book.id);
    try { setSaved(readSavedCollections(localStorage.getItem(COLLECTION_STORAGE_KEY), ids)); }
    catch { setNotice("Your saved shelves could not be opened. They have not been changed. Check browser storage access before saving."); }
    setReady(true);
    function readLink() {
      if (["#catalog", "#today", "#request"].includes(window.location.hash)) {
        window.location.replace(`/catalog${window.location.hash}`);
        return;
      }
      if (!window.location.hash.startsWith("#collection=")) return;
      const collection = readCollectionHash(window.location.hash, ids);
      if (collection) { setView({ kind: "collection", collection, source: "shared" }); setNotice(""); }
      else setNotice("This collection link is incomplete or contains books that are no longer available. Ask for a fresh link, or make your own collection.");
    }
    readLink();
    window.addEventListener("hashchange", readLink);
    return () => window.removeEventListener("hashchange", readLink);
  }, [books]);

  function navigate(next: View) {
    setView(next); setNotice(""); setLink("");
    window.history.replaceState(null, "", window.location.pathname);
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
  }

  function save(collection: Collection, id?: string): string | null {
    try {
      const current = readSavedCollections(localStorage.getItem(COLLECTION_STORAGE_KEY), knownIds);
      const record = { ...collection, id: id ?? crypto.randomUUID() };
      const next = upsertCollection(current, record);
      localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(next));
      setSaved(next);
      navigate({ kind: "collection", collection: record, source: "saved", id: record.id });
      setNotice("Saved in this browser. Your shelf is ready whenever you are.");
      return null;
    } catch {
      return "Could not save this collection. Browser storage may be unavailable, full, or contain unreadable shelves. Your existing data has not been replaced. Keep this page open and try again.";
    }
  }

  async function share(collection: Collection) {
    const url = `${window.location.origin}/collections${collectionHash(collection)}`;
    setLink(url);
    try { await navigator.clipboard.writeText(url); setNotice("Link copied. Anyone with it can view this snapshot. Later edits need a new link."); }
    catch { setNotice("Copy the link below to share this snapshot."); }
  }

  return <div className={`br-room br-theme-${view.kind === "collection" ? view.collection.theme : "paper"}`}>
    <a href="#collections-main" className="br-skip">Skip to content</a>
    <header className="br-nav">
      <button className="br-brand" onClick={() => navigate({ kind: "home" })} aria-label="Books Radar home"><svg viewBox="0 0 32 32" aria-hidden="true" fill="none"><path d="M4 7c5-1 8 0 12 3 4-3 7-4 12-3v19c-5-1-8 0-12 3-4-3-7-4-12-3V7Z" stroke="currentColor" strokeWidth="1.6" /><path d="M16 10v19M8 12l5 2M8 17l5 2M20 14l4-2M20 19l4-2" stroke="currentColor" /></svg><span>Books Radar<span className="br-brand-sub">A home for your books</span></span></button>
      <nav aria-label="Books Radar"><Link href="/catalog">The library</Link><button aria-current={view.kind === "home" ? "page" : undefined} onClick={() => navigate({ kind: "home" })}>Collections</button></nav>
      <button className="br-button br-button-small" disabled={view.kind === "edit"} onClick={() => navigate({ kind: "edit", initial: emptyCollection })}>＋ <span>Create a collection</span></button>
    </header>
    <main id="collections-main" className="br-main" ref={main} tabIndex={-1}>
      {notice && <div className="br-notice" role="status">{notice}</div>}
      {view.kind === "home" && <>
        <section className="br-intro">
          <p className="br-kicker"><span /> A personal library, made by you</p>
          <h1>A little library.<br className="br-mobile-break" />{" "}<em>All you.</em></h1>
          <p className="br-intro-description">The books that stay with you deserve a place of their own.<br />{" "}Gather them into a collection. Pass a little of yourself along.</p>
          <button className="br-button" onClick={() => navigate({ kind: "edit", initial: emptyCollection })}>Make your first shelf <span aria-hidden="true">＋</span></button>
          <span className="br-intro-note">No account. Just good books.</span>
        </section>
        <section className="br-featured" aria-label="Featured sample collection">
          <div className="br-handwritten" aria-hidden="true">a few favorites, a whole world<svg viewBox="0 0 80 50" fill="none"><path d="M3 5C20 4 65 12 57 40m-9-9 9 11 12-10" stroke="currentColor" strokeWidth="1.5" /></svg></div>
          <Shelf collection={sampleCollections[0]} books={books} />
          <div className="br-featured-caption"><div><span className="br-kicker">A sample collection</span><h2>{sampleCollections[0].title}</h2></div><button className="br-text-button" onClick={() => navigate({ kind: "collection", collection: sampleCollections[0], source: "sample" })}>Take a closer look <span aria-hidden="true">↗</span></button></div>
        </section>
        <section className="br-collections-section" aria-labelledby="your-shelves">
          <div className="br-section-heading"><div><p className="br-kicker">Collected, not consumed</p><h2 id="your-shelves">Your little corner.</h2></div><span className="br-local-label">Saved on this device</span></div>
          {!ready ? <p role="status">Opening your shelves…</p> : saved.length === 0 ? <div className="br-empty-home"><div className="br-empty-icon" aria-hidden="true">↳</div><div><h3>There’s room for your story.</h3><p>A shelf for a new obsession, a season of life, or someone you love.</p></div><button className="br-outline-button" onClick={() => navigate({ kind: "edit", initial: emptyCollection })}>Start a collection</button></div> : <div className="br-collection-grid">{saved.map((collection) => <button className={`br-collection-card br-theme-${collection.theme}`} key={collection.id} onClick={() => navigate({ kind: "collection", collection, source: "saved", id: collection.id })}><Shelf collection={collection} books={books} compact /><div className="br-card-copy"><span>{collection.bookIds.length} books · Your collection</span><h3>{collection.title}</h3><p>{collection.description || "A little library of your own."}</p></div></button>)}</div>}
        </section>
        <section className="br-inspiration" aria-labelledby="inspiration-heading"><div className="br-section-heading"><div><p className="br-kicker">Every shelf starts somewhere</p><h2 id="inspiration-heading">Borrow a little inspiration.</h2></div><span className="br-local-label">Sample shelves to make your own</span></div><div className="br-collection-grid">{sampleCollections.slice(1).map((collection) => <button className={`br-collection-card br-theme-${collection.theme}`} key={collection.title} onClick={() => navigate({ kind: "collection", collection, source: "sample" })}><Shelf collection={collection} books={books} compact /><div className="br-card-copy"><span>{collection.bookIds.length} books · Sample collection</span><h3>{collection.title}</h3><p>{collection.description}</p><span className="br-card-action">Explore this shelf ↗</span></div></button>)}</div></section>
      </>}
      {view.kind === "edit" && <CollectionEditor key={view.id ?? "new"} initial={view.initial} books={books} onCancel={() => navigate({ kind: "home" })} onSave={(collection) => save(collection, view.id)} />}
      {view.kind === "collection" && <>
        <button className="br-back br-text-button" onClick={() => navigate({ kind: "home" })}>← All collections</button>
        <section className="br-collection-intro"><p className="br-kicker">{view.source === "sample" ? "A sample collection" : view.source === "shared" ? "A shelf, shared with you" : "Your collection"} · {view.collection.bookIds.length} books</p><h1>{view.collection.title}</h1>{view.collection.description && <p className="br-collection-description">{view.collection.description}</p>}{view.collection.byline && <p className="br-byline">Curated by <strong>{view.collection.byline}</strong></p>}<div className="br-actions"><button className="br-button" onClick={() => share(view.collection)}>Copy share link <span aria-hidden="true">↗</span></button><button className="br-outline-button" onClick={() => navigate({ kind: "edit", initial: view.collection, id: view.source === "saved" ? view.id : undefined })}>{view.source === "saved" ? "Edit collection" : "Make it yours"}</button></div><p className="br-share-note">Sharing includes the title, byline, description, and books. Anyone with the link can read them.</p></section>
        {link && <div className="br-share-link"><label htmlFor="share-link">Your collection link</label><input id="share-link" readOnly value={link} onFocus={(event) => event.target.select()} /><p>A snapshot of this shelf. Copy a new link after making changes.</p></div>}
        <Shelf collection={view.collection} books={books} />
        <section className="br-reading-list" aria-labelledby="inside-heading"><div className="br-section-heading"><h2 id="inside-heading">Between these covers.</h2><span className="br-local-label">Open a book. Follow a thought.</span></div>{view.collection.bookIds.map((id, index) => {
          const book = books.find((item) => item.id === id)!;
          return <Link className="br-reading-row" href={`/books/${book.id}`} key={id}><span className="br-order">{String(index + 1).padStart(2, "0")}</span><div><h3>{book.title}</h3><p>{book.author}</p></div><span className="br-reading-shelf">{book.shelf}</span><span aria-hidden="true">↗</span></Link>;
        })}</section>
      </>}
    </main>
    <footer className="br-footer"><span>Books Radar <i>·</i> A little more human, one book at a time.</span><Link href="/catalog">Explore the full library ↗</Link><small>Original typographic covers, not publisher artwork.</small></footer>
  </div>;
}
