import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { hasRole } from "@/lib/auth/session";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { Topbar } from "@/components/admin/topbar";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const user = await guard();
  const canSeeRequests = hasRole(user, "ADMIN");
  const [messages, candidatures] = canSeeRequests
    ? await Promise.all([
        db.contactMessage.count({ where: { status: "NEW" } }),
        db.candidature.count({ where: { status: "NEW" } }),
      ])
    : [0, 0];
  const defaultOpen = (await cookies()).get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar role={user.role} counts={{ messages, candidatures }} />
      <SidebarInset>
        <Topbar user={{ name: user.name, email: user.email, role: user.role }} />
        <div className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
