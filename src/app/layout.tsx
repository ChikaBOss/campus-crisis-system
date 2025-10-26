import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Campus Crisis Management System",
  description: "FUTO Emergency Reporting & Security Platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-800">{children}</body>
    </html>
  );
}