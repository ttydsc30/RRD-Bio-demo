import type { Metadata } from "next";

import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

import "./globals.css";

export const metadata: Metadata = {
  title: "Biomedical Resource Discovery Platform",
  description: "Searchable biomedical web resource database built from structured URL metadata."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="container-shell py-8 md:py-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
