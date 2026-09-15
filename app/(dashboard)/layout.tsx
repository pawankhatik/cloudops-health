import { auth } from "@/auth";
import { NAVIGATION_ITEMS } from "@/lib/auth/navigation";
import { getCurrentUserPermissions } from "@/lib/auth/authorization";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const permissions = await getCurrentUserPermissions();

  const navigationItems = NAVIGATION_ITEMS.filter((item) =>
    permissions.includes(item.permission),
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-slate-800 bg-slate-900 lg:block">
          <div className="border-b border-slate-800 px-6 py-5">
            <h1 className="text-xl font-bold tracking-tight">
              CloudOps
            </h1>

            <p className="mt-1 text-xs text-slate-400">
              Cloud Operations Platform
            </p>
          </div>

          <nav className="p-4">
            <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Platform
            </p>

            <div className="space-y-1">
              {navigationItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <div className="absolute bottom-0 w-64 border-t border-slate-800 bg-slate-900 p-4">
            <p className="truncate text-sm font-medium text-white">
              {session.user.name}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {session.user.role}
            </p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900/80 px-6">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Cloud Operations
              </h2>
            </div>

            <div className="text-right">
              <p className="text-sm font-medium text-white">
                {session.user.name}
              </p>

              <p className="text-xs text-slate-400">
                {session.user.role}
              </p>
            </div>
          </header>

          <main className="flex-1 p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
