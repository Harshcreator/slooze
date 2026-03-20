import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Slooze Food Ordering Assignment",
  description: "Next.js food ordering app with RBAC and country-scoped access.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
