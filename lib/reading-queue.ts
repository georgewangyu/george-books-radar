import exploreQueueData from "@/data/explore-queue.json";

export type ReadingQueueBook = {
  id: string;
  title: string;
  author: string;
  tab: "general" | "sci-fi";
  lane: string;
  reason: string;
  readFor: string;
};

export const readingQueue = exploreQueueData as ReadingQueueBook[];
export const generalReadingQueue = readingQueue.filter((book) => book.tab === "general");
export const sciFiReadingQueue = readingQueue.filter((book) => book.tab === "sci-fi");
