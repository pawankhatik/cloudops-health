import Link from "next/link";

import type { NavigationItem } from "@/lib/auth/navigation";

type SidebarProps = {
  navigationItems: readonly NavigationItem[];
  user: {
    name?: string | null;
    role?: string | null;
  };
};

function getNavigationGroup(label: string) {
  if (
    [
      "Dashboard",
      "AWS Accounts",
      "Cloud Resources",
      "AWS Scans",
    ].includes(label)
  ) {
    return "Infrastructure";
  }

  if (
    [
      "Assessments",
      "Compliance",
      "Findings",
    ].includes(label)
  ) {
    return "Security & Compliance";
  }

  if (
    [
      "Cost",
      "Reports",
    ].includes(label)
  ) {
    return "FinOps & Reporting";
  }

  return "Administration";
}

function Icon({ label }: { label: string }) {
  const common =
    "h-5 w-5 shrink-0";

  switch (label) {
    case "Dashboard":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );

    case "AWS Accounts":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M4 19h16" />
          <path d="M5 19V9l7-5 7 5v10" />
          <path d="M9 19v-5h6v5" />
          <path d="M9 10h.01M15 10h.01" />
        </svg>
      );

    case "Cloud Resources":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 8.5 4.5 4.5 0 0 0 7 18Z" />
        </svg>
      );

    case "AWS Scans":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M4 7V5a1 1 0 0 1 1-1h2" />
          <path d="M17 4h2a1 1 0 0 1 1 1v2" />
          <path d="M20 17v2a1 1 0 0 1-1 1h-2" />
          <path d="M7 20H5a1 1 0 0 1-1-1v-2" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );

    case "Assessments":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
          <path d="m8 9 2 2 5-5" />
          <path d="M8 16h8" />
        </svg>
      );

    case "Compliance":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M12 3 20 6v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case "Findings":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M12 3 21 19H3L12 3Z" />
          <path d="M12 9v4" />
          <path d="M12 16h.01" />
        </svg>
      );

    case "Cost":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M12 3v18" />
          <path d="M17 7.5C17 5.8 15.2 5 12.5 5S8 5.8 8 7.5 9.7 10 12.5 10s4.5.8 4.5 2.5S15.2 15 12.5 15 8 14.2 8 12.5" />
        </svg>
      );

    case "Reports":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M5 20V10" />
          <path d="M12 20V4" />
          <path d="M19 20v-7" />
        </svg>
      );

    case "Users & Roles":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <circle cx="9" cy="8" r="3" />
          <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
          <path d="M16 5.5a3 3 0 0 1 0 5.8" />
          <path d="M18 14c1.8.8 3 2.5 3 4.5" />
        </svg>
      );

    case "Settings":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.6v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H6v-2.6h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V5h2.6v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2v2.6h-.2a1.7 1.7 0 0 0-1.5 1Z" />
        </svg>
      );

    default:
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}

export function Sidebar({
  navigationItems,
  user,
}: SidebarProps) {
  let currentGroup = "";

  return (
    <aside className="hidden w-72 shrink-0 bg-slate-950 text-slate-300 lg:flex lg:flex-col">
      <div className="border-b border-slate-800 px-6 py-6">
        <Link
          href="/"
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-950/40">
            <span className="text-lg font-bold text-white">
              C
            </span>
          </div>

          <div>
            <p className="text-lg font-bold tracking-tight text-white">
              Infranoro
            </p>

            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Cloud Operations
            </p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-5">
        {navigationItems.map((item) => {
          const group = getNavigationGroup(
            item.label,
          );

          const showGroup = group !== currentGroup;

          currentGroup = group;

          return (
            <div key={item.href}>
              {showGroup ? (
                <p className="mb-2 mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 first:mt-0">
                  {group}
                </p>
              ) : null}

              <Link
                href={item.href}
                className="group mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition-all duration-150 hover:bg-slate-900 hover:text-white"
              >
                <Icon label={item.label} />

                <span>{item.label}</span>
              </Link>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
            {(user.name?.charAt(0) ?? "U").toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {user.name ?? "User"}
            </p>

            <p className="mt-0.5 truncate text-xs text-slate-500">
              {user.role ?? "User"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
