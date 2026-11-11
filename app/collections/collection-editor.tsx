"use client";

import { useMemo, useState } from "react";
import type { Book } from "@/lib/books";
import { MAX_COLLECTION_BOOKS, parseCollection, type Collection } from "@/lib/collections";
import { BookJacket } from "./book-jacket";

type Props = {
  initial: Collection;
  books: Book[];
  onCancel: () => void;
  onSave: (collection: Collection) => string | null;
};

export function CollectionEditor({ initial, books, onCancel, onSave }: Props) {
  const [draft, setDraft] = useState(initial);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const matches = useMemo(() => books.filter((book) =>
    `${book.title} ${book.author} ${book.shelf}`.toLowerCase().includes(query.toLowerCase())), [books, query]);
  const selected = draft.bookIds.map((id) => books.find((book) => book.id === id)!);

  function toggle(id: string) {
    setError("");
    setDraft((current) => ({ ...current, bookIds: current.bookIds.includes(id)
      ? current.bookIds.filter((bookId) => bookId !== id)
      : current.bookIds.length < MAX_COLLECTION_BOOKS ? [...current.bookIds, id] : current.bookIds }));
  }
  function move(index: number, direction: -1 | 1) {
    const next = [...draft.bookIds];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    setDraft({ ...draft, bookIds: next });
  }
  return (
    <form className="br-editor" onSubmit={(event) => {
      event.preventDefault();
      const parsed = parseCollection(draft, books.map((book) => book.id));
      if (!parsed) { setError("Give your collection a title and choose at least one book."); return; }
      setError(onSave(parsed) ?? "");
    }}>
      <div className="br-editor-top">
        <div><p className="br-kicker">Your next little world</p><h1>Make it <em>yours.</em></h1></div>
        <div className="br-actions"><button className="br-text-button" type="button" onClick={onCancel}>Cancel</button><button className="br-button" type="submit">Save collection</button></div>
      </div>
      <p className="br-storage-note">Saved in this browser. You choose when to share it.</p>
      {error && <p className="br-error" role="alert">{error}</p>}
      <div className="br-editor-grid">
        <section className="br-editor-details" aria-label="Collection details">
          <label htmlFor="collection-title">Name your collection</label>
          <input id="collection-title" value={draft.title} maxLength={80} required placeholder="Books for a new beginning" onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
          <label htmlFor="collection-byline">Curated by <span>(optional)</span></label>
          <input id="collection-byline" value={draft.byline} maxLength={40} placeholder="Your name or pen name" onChange={(event) => setDraft({ ...draft, byline: event.target.value })} />
          <label htmlFor="collection-description">What brings these books together? <span>(optional)</span></label>
          <textarea id="collection-description" value={draft.description} maxLength={240} rows={3} placeholder="A feeling, a question, a place to begin…" onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          <fieldset className="br-theme-picker"><legend>Choose your paper</legend>{(["paper", "sage", "rose"] as const).map((theme) => <label key={theme} className={`br-theme-option br-theme-${theme}`}><input type="radio" name="theme" value={theme} checked={draft.theme === theme} onChange={() => setDraft({ ...draft, theme })} /><span>{theme === "paper" ? "Oat" : theme === "sage" ? "Sage" : "Blush"}</span></label>)}</fieldset>
          <div className="br-selection-heading"><h2>On your shelf</h2><span>{selected.length} / {MAX_COLLECTION_BOOKS}</span></div>
          {selected.length === 0 ? <div className="br-empty-selection"><span aria-hidden="true">＋</span><p>A good shelf starts with one book.<br />Pick a title from the library.</p></div> : <ol className="br-selected-books">{selected.map((book, index) => <li key={book.id}>
            <span className="br-order">{String(index + 1).padStart(2, "0")}</span><div><strong>{book.title}</strong><small>{book.author}</small></div>
            <div className="br-order-actions"><button type="button" disabled={index === 0} aria-label={`Move ${book.title} earlier`} onClick={() => move(index, -1)}>↑</button><button type="button" disabled={index === selected.length - 1} aria-label={`Move ${book.title} later`} onClick={() => move(index, 1)}>↓</button><button type="button" aria-label={`Remove ${book.title}`} onClick={() => toggle(book.id)}>×</button></div>
          </li>)}</ol>}
        </section>
        <section className="br-picker" aria-labelledby="library-heading">
          <div className="br-picker-heading"><h2 id="library-heading">Find your books</h2><span>{books.length} in the library</span></div>
          <label className="br-search-label" htmlFor="book-search">Search by title, author, or theme</label>
          <input id="book-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “fiction” or “creativity”" />
          <p className="br-picker-count" role="status">{matches.length} {matches.length === 1 ? "book" : "books"}{selected.length >= MAX_COLLECTION_BOOKS ? " · Shelf full. Remove a book to add another." : " · Choose up to 12"}</p>
          {matches.length === 0 && <p className="br-empty-results">No books found. Try a different title, author, or theme.</p>}
          <div className="br-pick-grid">{matches.map((book) => {
            const added = draft.bookIds.includes(book.id);
            return <button key={book.id} type="button" className="br-pick-book" aria-pressed={added} disabled={!added && selected.length >= MAX_COLLECTION_BOOKS} onClick={() => toggle(book.id)} aria-label={`${added ? "Remove" : "Add"} ${book.title}`}>
              <BookJacket book={book} small /><span className="br-pick-title">{book.title}</span><span className="br-pick-author">{book.author}</span><span className="br-pick-state">{added ? "✓ On your shelf" : "+ Add to shelf"}</span>
            </button>;
          })}</div>
        </section>
      </div>
    </form>
  );
}
