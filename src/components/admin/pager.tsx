import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Pager({
  page,
  total,
  pageSize,
  basePath,
  search,
}: {
  page: number;
  total: number;
  pageSize: number;
  basePath: string;
  search: Record<string, string | string[] | undefined>;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(search)) if (typeof v === "string" && v && k !== "page") params.set(k, v);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className="mt-4 flex items-center justify-between gap-4 text-sm text-muted-foreground">
      <p>
        {from}–{to} sur <span className="font-medium text-foreground">{total}</span>
      </p>
      {pages > 1 && (
        <div className="flex items-center gap-1">
          <Link
            aria-disabled={page <= 1}
            href={href(page - 1)}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), page <= 1 && "pointer-events-none opacity-50")}
          >
            <ChevronLeft /> Précédent
          </Link>
          <span className="px-2 tabular-nums">
            {page} / {pages}
          </span>
          <Link
            aria-disabled={page >= pages}
            href={href(page + 1)}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), page >= pages && "pointer-events-none opacity-50")}
          >
            Suivant <ChevronRight />
          </Link>
        </div>
      )}
    </div>
  );
}
