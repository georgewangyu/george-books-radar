import type { Metadata } from "next";
import { BooksRadarApp } from "../books-radar-app";
import { books } from "@/lib/books";

export const metadata: Metadata = {
  title: "The library · Books Radar",
  alternates: { canonical: "/catalog" },
};

export default function CatalogPage() {
  return <BooksRadarApp books={books} />;
}
