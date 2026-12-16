
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FLOWSPOT — Queue management",
  description: "Manage customer queues simply and efficiently.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
