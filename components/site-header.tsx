"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Menu, Table2, Trophy, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
    { href: "/fixtures", label: "Fixtures", icon: CalendarDays },
    { href: "/results", label: "Results", icon: Trophy },
    { href: "/tables/men", label: "Men Table", icon: Table2 },
    { href: "/tables/ladies", label: "Ladies Table", icon: Table2 },
] as const;

function isLinkActive(pathname: string, href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
    const pathname = usePathname();
    const [isNavOpen, setIsNavOpen] = useState(false);

    useEffect(() => {
        if (!isNavOpen) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isNavOpen]);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768 && isNavOpen) {
                setIsNavOpen(false);
            }
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [isNavOpen]);

    useEffect(() => {
        setIsNavOpen(false);
    }, [pathname]);

    return (
        <>
            <AnimatePresence>
                {isNavOpen && (
                    <motion.div
                        className="fixed inset-0 z-[100] flex min-h-screen w-full flex-col items-center border-brand/20 bg-gradient-to-b from-indigo-200 via-indigo-300/90 to-brand/30 pb-8 dark:border-accent/25 dark:from-brand-darker dark:via-brand-dark dark:to-[#0a0a1f] md:hidden"
                        initial={{ opacity: 0, x: "100%" }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Site navigation"
                    >
                        <motion.div
                            className="mt-4 w-full border-b border-brand/25 bg-brand/10 p-3 dark:border-accent/30 dark:bg-brand/25"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ delay: 0.1 }}
                        >
                            <button
                                type="button"
                                onClick={() => setIsNavOpen(false)}
                                className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-brand/40 bg-brand text-white shadow-md transition hover:bg-brand-dark dark:border-gold/50 dark:bg-gold dark:text-brand-darker dark:hover:bg-gold/90"
                                aria-label="Close menu"
                            >
                                <X className="h-5 w-5" aria-hidden />
                            </button>
                        </motion.div>

                        <motion.nav
                            className="mt-8 flex w-full max-w-sm flex-1 flex-col items-stretch gap-2 px-6"
                            initial="hidden"
                            animate="visible"
                            exit="hidden"
                            variants={{
                                visible: { transition: { staggerChildren: 0.08 } },
                                hidden: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
                            }}
                        >
                            {links.map((link) => {
                                const active = isLinkActive(pathname, link.href);
                                const Icon = link.icon;
                                return (
                                    <motion.div
                                        key={link.href}
                                        variants={{
                                            hidden: { opacity: 0, x: -40 },
                                            visible: { opacity: 1, x: 0 },
                                        }}
                                    >
                                        <Link
                                            href={link.href}
                                            onClick={() => setIsNavOpen(false)}
                                            className={`flex items-center gap-3 rounded-lg px-4 py-3 text-base font-medium transition ${
                                                active
                                                    ? "bg-brand text-white shadow-md ring-1 ring-brand-dark/30 dark:bg-gold dark:text-brand-darker dark:ring-gold/40"
                                                    : "bg-white/70 text-brand-dark hover:bg-white hover:text-brand dark:bg-brand/40 dark:text-accent dark:hover:bg-brand/55 dark:hover:text-white"
                                            }`}
                                        >
                                            <Icon
                                                className={`h-6 w-6 shrink-0 ${active ? "text-gold dark:text-brand-darker" : "text-brand dark:text-gold"}`}
                                                aria-hidden
                                            />
                                            <span>{link.label}</span>
                                        </Link>
                                    </motion.div>
                                );
                            })}
                        </motion.nav>

                        <motion.div
                            className="px-6 pb-4"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            transition={{ delay: 0.35 }}
                        >
                            <ThemeToggle />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            {/*  */}
            <header className="sticky top-0 z-20 border-b border-indigo-900/10 bg-gradient-to-r from-white via-indigo-50 to-indigo-50/70 backdrop-blur dark:border-indigo-800/20 dark:from-[#0a0a1f] dark:via-indigo-950/50 dark:to-[#0a0a1f]">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <Link href="/" className="flex items-center gap-3 text-lg font-semibold">
                        <span className="flex items-center gap-2 rounded-xl bg-white px-2.5 py-1.5 shadow-sm ring-1 ring-black/5">
                            <Image
                                src="/Pcea church logo.jfif"
                                alt="PCEA church crest"
                                width={44}
                                height={44}
                                className="h-9 w-auto object-contain"
                                priority
                            />
                            <span aria-hidden className="h-7 w-px bg-slate-200" />
                            <Image
                                src="/youth logo.webp"
                                alt="PCEA Youth Fellowship crest"
                                width={35}
                                height={44}
                                className="h-9 w-auto object-contain"
                                priority
                            />
                        </span>
                        <span className="hidden sm:inline">P.C.E.A Makongeni Parish Youth Football League</span>
                    </Link>
                    <nav className="hidden items-center gap-5 text-sm md:flex">
                        {links.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="transition hover:text-brand dark:hover:text-accent"
                            >
                                {link.label}
                            </Link>
                        ))}

                        <ThemeToggle />
                    </nav>
                    <div className="flex items-center gap-2 md:hidden">
                        <button
                            type="button"
                            onClick={() => setIsNavOpen(true)}
                            className="rounded-md border border-indigo-900/15 p-2 text-brand transition hover:bg-indigo-50 dark:border-indigo-700/50 dark:text-accent dark:hover:bg-indigo-900/40"
                            aria-expanded={isNavOpen}
                            aria-label="Open menu"
                        >
                            <Menu className="h-4 w-4" aria-hidden />
                        </button>
                    </div>
                </div>
            </header>
        </>
    );
}
