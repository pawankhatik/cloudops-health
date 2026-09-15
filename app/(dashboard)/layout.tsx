import { auth } from "@/auth";
import { redirect } from "next/navigation";

import { Sidebar } from "@/components/layout/sidebar";
import { getCurrentUserPermissions } from "@/lib/auth/authorization";
import { NAVIGATION_ITEMS } from "@/lib/auth/navigation";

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

  const navigationItems = NAVIGATION_ITEMS.filter(
    (item) => permissions.includes(item.permission),
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar
          navigationItems={navigationItems}
          user={{
            name: session.user.name,
            role: session.user.role,
          }}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-6 backdrop-blur">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Cloud Operations
              </p>

              <h2 className="text-sm font-semibold text-slate-900">
                Infrastructure Management
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-900">
                  {session.user.name}
                </p>

                <p className="text-xs text-slate-500">
                  {session.user.role}
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                {(session.user.name?.charAt(0) ??
                  "U"
                ).toUpperCase()}
              </div>
            </div>
          </header>

          <main className="flex-1 p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
