import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Todoist Enhanced Fidelity",
  description: "A high-fidelity Todoist-style productivity application.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[var(--color-app-bg)] text-[var(--color-ink)] antialiased">
        {children}
      </body>
    </html>
  );
}
