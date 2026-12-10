"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Plus } from "lucide-react";
import type { UserRole } from "@/generated/prisma/enums";
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command";
import { ACCOUNT_ITEM, NAV_GROUPS, canSee } from "./nav";

const EVENT = "yk:command-palette";
export const openCommandPalette = () => window.dispatchEvent(new Event(EVENT));

const CREATE = [
    {
        title: "Nouveau service",
        href: "/admin/services/new",
        min: "EDITOR" as const,
    },
    {
        title: "Nouveau membre d'équipe",
        href: "/admin/team/new",
        min: "EDITOR" as const,
    },
    {
        title: "Nouveau partenaire",
        href: "/admin/partners/new",
        min: "EDITOR" as const,
    },
    {
        title: "Nouvelle question FAQ",
        href: "/admin/faq/new",
        min: "EDITOR" as const,
    },
];

export function CommandPalette({ role }: { role: UserRole }) {
    const [open, setOpen] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setOpen((v) => !v);
            }
        };
        const onOpen = () => setOpen(true);
        window.addEventListener("keydown", onKey);
        window.addEventListener(EVENT, onOpen);
        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener(EVENT, onOpen);
        };
    }, []);

    const go = (href: string) => {
        setOpen(false);
        router.push(href);
    };

    return (
        <CommandDialog
            open={open}
            onOpenChange={setOpen}
            title="Palette de commandes"
            description="Naviguer dans le back-office"
        >
            <Command>
                <CommandInput placeholder="Aller à…" />
                <CommandList>
                    <CommandEmpty>Aucun résultat.</CommandEmpty>
                    {NAV_GROUPS.map((group) => {
                        const items = group.items.filter((i) =>
                            canSee(role, i),
                        );
                        if (!items.length) return null;
                        return (
                            <CommandGroup
                                key={group.label}
                                heading={group.label}
                            >
                                {items.map((item) => (
                                    <CommandItem
                                        key={item.href}
                                        value={`${item.title} ${item.keywords ?? ""}`}
                                        onSelect={() => go(item.href)}
                                    >
                                        <item.icon /> {item.title}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        );
                    })}
                    <CommandSeparator />
                    <CommandGroup heading="Créer">
                        {CREATE.map((c) => (
                            <CommandItem
                                key={c.href}
                                value={c.title}
                                onSelect={() => go(c.href)}
                            >
                                <Plus /> {c.title}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                    <CommandGroup heading="Autres">
                        <CommandItem
                            value={ACCOUNT_ITEM.title}
                            onSelect={() => go(ACCOUNT_ITEM.href)}
                        >
                            <ACCOUNT_ITEM.icon /> {ACCOUNT_ITEM.title}
                        </CommandItem>
                        <CommandItem
                            value="Voir le site public"
                            onSelect={() => {
                                setOpen(false);
                                window.open("/fr", "_blank");
                            }}
                        >
                            <ExternalLink /> Voir le site public
                        </CommandItem>
                    </CommandGroup>
                </CommandList>
            </Command>
        </CommandDialog>
    );
}
