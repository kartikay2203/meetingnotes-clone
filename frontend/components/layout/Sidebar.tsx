/**
 * components/layout/Sidebar.tsx
 *
 * The left navigation sidebar, present on every page. Purely
 * presentational - it takes no props and manages no state, since its
 * links are static and don't depend on any data. This is the
 * simplest possible component: a good example of "if it doesn't
 * need state or props, don't add them."
 */

import Link from "next/link";

// Each entry describes one sidebar link: the label shown to the
// user, the path it navigates to, and an emoji used as a lightweight
// stand-in for an icon (avoids pulling in an icon library just for
// a handful of static icons).
const NAV_ITEMS = [
  { label: "Home", href: "/", icon: "🏠" },
  { label: "Meetings", href: "/", icon: "📅" },
  { label: "Settings", href: "/settings", icon: "⚙️" },
];

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-56 flex-col border-r border-border bg-surface">
      {/* App branding at the top of the sidebar */}
      <div className="flex items-center gap-2 px-5 py-6">
        <span className="text-2xl">🔥</span>
        <span className="text-lg font-semibold text-text-primary">
          MeetingNotes
        </span>
      </div>

      {/* Navigation links */}
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-accent-light hover:text-accent"
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
