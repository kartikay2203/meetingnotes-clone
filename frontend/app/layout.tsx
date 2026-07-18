import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";

export const metadata: Metadata = {
  title: "MeetingNotes - AI Meeting Assistant",
  description: "Browse meetings, transcripts, summaries, and action items.",
};

/**
 * app/layout.tsx
 *
 * The root layout - Next.js wraps every single page in this
 * automatically. Only the Sidebar lives here, not the Navbar,
 * because the Navbar's content is different on the Dashboard page
 * (search bar + "New Meeting" button) versus the Meeting Detail page
 * (back button + title + Edit/Delete), per our Phase 6 wireframes.
 * Each page renders its own header for that reason - putting a fixed
 * Navbar here would force every page to share the same header shape.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          {/* flex-1 makes this take all remaining width next to the
              fixed-width Sidebar. overflow-y-auto lets page content
              scroll independently while the Sidebar stays fixed in
              place. */}
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
