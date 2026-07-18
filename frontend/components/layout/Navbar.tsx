/**
 * components/layout/Navbar.tsx
 *
 * The top navigation bar - houses the search input and the "New
 * Meeting" button (FR5, and the entry point for FR14).
 *
 * This component is deliberately "dumb" (presentational only): it
 * doesn't know how search works or what happens when you click "New
 * Meeting" - it just renders the UI and calls the callback props
 * it's given. The Dashboard page (which uses this component) owns
 * the actual state and logic. This separation means Navbar could be
 * reused on a different page with completely different search
 * behavior, without changing this file at all.
 */

interface NavbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onNewMeetingClick: () => void;
}

export default function Navbar({
  searchValue,
  onSearchChange,
  onNewMeetingClick,
}: NavbarProps) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-background px-6 py-4">
      {/* Search input - controlled component, value/onChange passed
          down from the parent so the parent can use the search text
          to filter the meetings list. */}
      <input
        type="text"
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search meetings..."
        className="w-80 rounded-lg border border-border bg-surface px-4 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent"
      />

      <div className="flex items-center gap-4">
        <button
          onClick={onNewMeetingClick}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
        >
          + New Meeting
        </button>

        {/* Profile placeholder - explicitly out of scope per Phase 1
            (no real auth), shown as a static avatar circle. */}
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-light text-sm font-semibold text-accent">
          U
        </div>
      </div>
    </header>
  );
}
