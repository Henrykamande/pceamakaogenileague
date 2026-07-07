"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function AdminLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        setError("");
        setIsLoading(true);
        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                setError(data.message || "Login failed");
                return;
            }

            router.push("/admin/dashboard");
            router.refresh();
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md flex-col items-center justify-center px-4 py-12 sm:px-6">
            <div className="mb-6 flex flex-col items-center text-center">
                <span className="flex items-center gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5">
                    <Image src="/Pcea church logo.jfif" alt="PCEA church crest" width={48} height={48} className="h-11 w-auto object-contain" priority />
                    <span aria-hidden className="h-8 w-px bg-slate-200" />
                    <Image src="/youth logo.webp" alt="PCEA Youth Fellowship crest" width={38} height={48} className="h-11 w-auto object-contain" priority />
                </span>
                <h1 className="mt-5 font-display text-3xl font-bold uppercase tracking-tight">Admin Sign In</h1>
                <p className="mt-1 text-sm text-slate-500">P.C.E.A Makongeni Parish Youth Football League</p>
            </div>

            <Card className="w-full">
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <label className="block space-y-1.5 text-sm font-medium">
                            <span>Email address</span>
                            <span className="relative block">
                                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="you@example.org"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    className="pl-9"
                                />
                            </span>
                        </label>

                        <label className="block space-y-1.5 text-sm font-medium">
                            <span>Password</span>
                            <span className="relative block">
                                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="••••••••"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    className="pl-9"
                                />
                            </span>
                        </label>

                        {error ? (
                            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">{error}</p>
                        ) : null}

                        <Button type="submit" className="w-full" disabled={isLoading}>
                            <ShieldCheck className="mr-2 h-4 w-4" />
                            {isLoading ? "Signing in..." : "Sign in"}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <p className="mt-6 text-center text-xs text-slate-400">Authorised personnel only. Contact the league administrator for access.</p>
        </div>
    );
}
