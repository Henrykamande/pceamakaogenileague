import type { MatchOutcome } from "@/lib/league";
import { cn } from "@/lib/utils";

const outcomeStyles: Record<MatchOutcome, string> = {
    W: "bg-emerald-500 text-white",
    D: "bg-slate-400 text-white dark:bg-slate-600",
    L: "bg-red-500 text-white",
};

export function FormGuide({ form, className }: { form: MatchOutcome[]; className?: string }) {
    const last5 = form.slice(-5);
    if (!last5.length) {
        return <span className="text-xs text-slate-400">—</span>;
    }

    return (
        <div className={cn("flex items-center gap-1", className)}>
            {last5.map((outcome, index) => (
                <span
                    key={index}
                    title={{ W: "Win", D: "Draw", L: "Loss" }[outcome]}
                    className={cn(
                        "flex h-5 w-5 items-center justify-center rounded-sm font-display text-[11px] font-semibold",
                        outcomeStyles[outcome],
                    )}
                >
                    {outcome}
                </span>
            ))}
        </div>
    );
}
