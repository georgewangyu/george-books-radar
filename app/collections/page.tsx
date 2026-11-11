import type { Metadata } from "next";
import { CollectionsApp } from "./collections-app";
import { books } from "@/lib/books";

export const metadata: Metadata = {
  title: "Your collections · Books Radar",
  description: "Make a little library of your own. Collect books, curate a shelf, and share it with someone.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return <CollectionsApp books={books.filter((book) => book.status !== "draft")} />;
}
