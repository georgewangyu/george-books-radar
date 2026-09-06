import type { Metadata } from "next";
import "./globals.css";
import { RadarFamilyNav } from "./radar-family-nav";

export const metadata: Metadata = {
  metadataBase: new URL("https://booksradar.snackoverflowgeorge.com"),
  title: "Books Radar",
  description:
    "Daily and weekly book recommendations from George, with a lightweight searchable shelf.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
  },
  openGraph: {
    title: "Books Radar",
    description:
      "Daily and weekly book recommendations from George, with a lightweight searchable shelf.",
    url: "https://booksradar.snackoverflowgeorge.com",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <RadarFamilyNav current="Books Radar" />
        {children}
      </body>
    </html>
  );
}
