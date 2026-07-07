"use client";

import { useState } from "react";
import { ClipboardList, PencilLine, PlusCircle, Trophy, UserPlus } from "lucide-react";
import { FixtureManager } from "@/components/admin/fixture-manager";
import { PlayerManager } from "@/components/admin/player-manager";
import { ResultEditor } from "@/components/admin/result-editor";
import { ResultEntryForm } from "@/components/admin/result-entry-form";
import { ScorerManager } from "@/components/admin/scorer-manager";
import { cn } from "@/lib/utils";

const TABS = [
    { id: "result", label: "Post Result", icon: PlusCircle, hint: "Record a completed match" },
    { id: "fixtures", label: "Manage Fixtures", icon: ClipboardList, hint: "Schedule upcoming matches" },
    { id: "edit", label: "Edit Results", icon: PencilLine, hint: "Correct a recorded result" },
    { id: "players", label: "Players", icon: UserPlus, hint: "Register players to teams" },
    { id: "scorers", label: "Goalscorers", icon: Trophy, hint: "Post match scorers" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AdminWorkspace() {
    const [active, setActive] = useState<TabId>("result");
    const activeTab = TABS.find((tab) => tab.id === active) ?? TABS[0];

    return (
        <div className="space-y-6">
            {/* Segmented tab control */}
            <div className="rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-5">
                    {TABS.map((tab) => {
                        const isActive = tab.id === active;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActive(tab.id)}
                                aria-pressed={isActive}
                                className={cn(
                                    "flex items-center gap-3 rounded-lg px-4 py-3 text-left transition-colors",
                                    isActive
                                        ? "bg-brand text-white shadow-sm"
                                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                                )}
                            >
                                <tab.icon className="h-5 w-5 flex-shrink-0" />
                                <span className="min-w-0">
                                    <span className="block font-display text-sm font-semibold uppercase tracking-wide">{tab.label}</span>
                                    <span className={cn("block truncate text-xs", isActive ? "text-indigo-100" : "text-slate-400")}>{tab.hint}</span>
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Active panel */}
            <div key={activeTab.id} className="animate-rise-in">
                {active === "result" && <ResultEntryForm />}
                {active === "fixtures" && <FixtureManager />}
                {active === "edit" && <ResultEditor />}
                {active === "players" && <PlayerManager />}
                {active === "scorers" && <ScorerManager />}
            </div>
        </div>
    );
}
