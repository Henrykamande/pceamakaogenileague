import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
        { href: "/fixtures", label: "Fixtures" },
        { href: "/results", label: "Results" },
        { href: "/tables/men", label: "Men Table" },
        { href: "/tables/ladies", label: "Ladies Table" },
];

export function SiteHeader() {
        return (
                <header className="sticky top-0 z-20 border-b border-indigo-900/10 bg-gradient-to-r from-white via-indigo-50 to-indigo-50/70 backdrop-blur dark:border-indigo-800/20 dark:from-[#0a0a1f] dark:via-indigo-950/50 dark:to-[#0a0a1f]">
                        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                                <Link href="/" className="flex items-center gap-3 text-lg font-semibold">
                                        <span className="flex items-center gap-2 rounded-xl bg-white px-2.5 py-1.5 shadow-sm ring-1 ring-black/5">
                                                <Image src="/Pcea church logo.jfif" alt="PCEA church crest" width={44} height={44} className="h-9 w-auto object-contain" priority />
                                                <span aria-hidden className="h-7 w-px bg-slate-200" />
                                                <Image src="/youth logo.webp" alt="PCEA Youth Fellowship crest" width={35} height={44} className="h-9 w-auto object-contain" priority />
                                        </span>
                                        <span className="hidden sm:inline">P.C.E.A Makongeni Parish Youth Football League</span>
                                </Link>
                                <nav className="hidden items-center gap-5 text-sm md:flex">
                                        {links.map((link) => (
                                                <Link key={link.href} href={link.href} className="transition hover:text-brand dark:hover:text-accent">
                                                        {link.label}
                                                </Link>
                                        ))}

                                        <ThemeToggle />
                                </nav>
                                <div className="flex items-center gap-2 md:hidden">
                                        <ThemeToggle />
                                        <button className="rounded-md border border-slate-300 p-2 dark:border-slate-700">
                                                <Menu className="h-4 w-4" />
                                        </button>
                                </div>
                        </div>
                </header>
        );
}
