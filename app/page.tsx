import { CollectionsApp } from "./collections/collections-app";
import { books } from "@/lib/books";

export default function Home() {
  return <CollectionsApp books={books.filter((book) => book.status !== "draft")} />;
}
