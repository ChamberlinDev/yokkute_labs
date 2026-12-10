import type { Metadata } from "next";
import "../globals.css";
import { fontMono, fontSans } from "@/lib/fonts";
import { ThemeProvider } from "@/components/admin/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Back-office", template: "%s · Back-office Yokkute Labs" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="fr" suppressHydrationWarning className={cn(fontSans.variable, fontMono.variable, "antialiased")}>
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
